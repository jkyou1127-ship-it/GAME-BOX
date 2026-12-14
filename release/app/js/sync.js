/* 계정 · 기록 동기화 (Firebase Auth: 이메일/비밀번호 · 이메일 링크 · 익명(게스트) + Firestore users/{uid})
 *
 * 로그인하면 최고 기록을 계정에 올려 두고, 같은 계정으로 로그인한 웹 · PC 앱 · Android 앱이 같은 기록을 쓴다.
 * 기록은 게임마다 "더 좋은 쪽"으로 합친다(js/store.js mergeMinigames). 어느 쪽이 먼저든 결과가 같아서 충돌이 없다.
 *   - 로그인 직후: 서버 기록과 이 기기 기록을 합쳐서 양쪽에 반영
 *   - 기록이 바뀔 때: 잠깐 모아서 올림 (1.5초)
 *   - 다른 기기에서 바뀌면: 실시간으로 받아서 합침
 * Firebase SDK 는 로그인했거나 로그인 화면에서 필요할 때만 불러온다 (처음 켤 때는 받지 않는다).
 * users/{uid}: { minigames, rev, device, app, updatedAt } — 규칙은 firestore.rules
 */
const Account = (() => {
  const SDK = 'https://www.gstatic.com/firebasejs/11.0.2/';
  const HINT = 'moum.signedIn'; // 이 기기에서 로그인한 적이 있으면 켤 때 바로 연결한다
  const LINK_EMAIL = 'moum.linkEmail'; // 로그인 링크를 보낼 때 쓴 이메일 (링크를 열 때 필요)
  /** 이메일 링크가 열릴 웹 주소. 링크는 브라우저에서 열리고, 앱(Android · PC)은 메일의 링크를 붙여넣어 로그인한다 */
  const WEB_URL = 'https://jkyou1127-ship-it.github.io/mini-game-moum/';
  const PUSH_MS = 1500;
  let fb = null; let auth = null; let db = null;
  let user = null; let unsub = null; let pushT = 0; let loading = null;
  const listeners = new Set();

  const A = {
    status: 'off',   // off(로그아웃) | connecting | idle | syncing | offline | error
    error: '',
    lastAt: 0, shopDenied: false,
    onApplied: null, // 서버 기록을 받아 이 기기 기록이 바뀌었을 때 (화면을 다시 그린다)
    get user() { return user; },
    /** 장터용: 로그인돼 있으면 Firestore 도구를 줘요 */
    async fs() { await A.ready(); return user ? { fb, db, user } : null; },
    get email() { return user ? user.email || '' : ''; },
    /** 게스트(익명) 계정인지 */
    get anon() { return !!(user && user.isAnonymous); },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    /** 켤 때: 이 기기에서 로그인한 적이 있으면 SDK 를 불러 자동으로 이어 간다 */
    autoStart() {
      let hint = false; try { hint = localStorage.getItem(HINT) === '1'; } catch (e) { /* 무시 */ }
      if (hint) A.ready().catch(() => {});
    },

    /** 가입. 게스트 계정이면 그 계정에 이메일을 연결해서 기록 · 계정을 그대로 이어 간다 */
    async signUp(email, password) {
      await A.ready();
      try {
        if (user && user.isAnonymous) { await fb.linkWithCredential(user, fb.EmailAuthProvider.credential(email.trim(), password)); set(A.status); }
        else await fb.createUserWithEmailAndPassword(auth, email.trim(), password);
      } catch (e) { throw authError(e); }
    },
    async signIn(email, password) { await A.ready(); try { await fb.signInWithEmailAndPassword(auth, email.trim(), password); } catch (e) { throw authError(e); } },
    /** 게스트(익명) 로그인: 이메일 없이 바로 쓴다. 나중에 가입하면 같은 계정에 이메일이 연결된다 */
    async signInGuest() { await A.ready(); try { await fb.signInAnonymously(auth); } catch (e) { throw authError(e); } },
    /** 이메일 링크 로그인: 메일로 로그인 링크를 보낸다 (비밀번호 없이) */
    async sendLink(email) {
      await A.ready();
      try { await fb.sendSignInLinkToEmail(auth, email.trim(), { url: WEB_URL, handleCodeInApp: true }); } catch (e) { throw authError(e); }
      try { localStorage.setItem(LINK_EMAIL, email.trim()); } catch (e) { /* 무시 */ }
    },
    /** 주소가 이메일 로그인 링크인지 (SDK 를 부르기 전에 확인) */
    isLink(url) { return /[?&]mode=signIn\b/.test(url || '') && /[?&]oobCode=/.test(url || ''); },
    get linkEmail() { try { return localStorage.getItem(LINK_EMAIL) || ''; } catch (e) { return ''; } },
    /** 링크로 로그인. email 이 없으면 링크를 보낼 때 저장해 둔 이메일을 쓴다 */
    async completeLink(url, email) {
      await A.ready();
      const em = (email || A.linkEmail).trim();
      if (!em) throw new Error('링크를 요청할 때 쓴 이메일을 입력해 주세요');
      if (!fb.isSignInWithEmailLink(auth, url)) throw new Error('올바른 로그인 링크가 아니에요');
      try {
        if (user && user.isAnonymous) {
          try { await fb.linkWithCredential(user, fb.EmailAuthProvider.credentialWithLink(em, url)); set(A.status); } catch (e) {
            if (e && /credential-already-in-use|email-already-in-use/.test(e.code)) await fb.signInWithEmailLink(auth, em, url); else throw e;
          }
        } else await fb.signInWithEmailLink(auth, em, url);
      } catch (e) { throw authError(e); }
      try { localStorage.removeItem(LINK_EMAIL); } catch (e) { /* 무시 */ }
    },
    /** 계정 삭제: 서버의 기록과 계정을 지운다. 이 기기의 기록은 남는다 */
    async deleteAccount() {
      await A.ready();
      if (!user) return;
      if (unsub) { unsub(); unsub = null; } // 지운 문서를 다시 올리지 않게
      clearTimeout(pushT);
      try { await fb.deleteDoc(ref()); await fb.deleteUser(user); } catch (e) { onUser(user); throw authError(e); }
    },
    async resetPassword(email) { await A.ready(); try { await fb.sendPasswordResetEmail(auth, email.trim()); } catch (e) { throw authError(e); } },
    async signOut() { await A.ready(); await fb.signOut(auth); }, // 이 기기의 기록은 그대로 남는다
    /** 지금 동기화 (버튼) */
    async syncNow() { if (!user) return; clearTimeout(pushT); await push(); },

    /** SDK 를 불러 Firebase 를 시작한다 (한 번만) */
    ready() {
      if (auth) return Promise.resolve();
      if (!loading) {
        loading = (async () => {
          if (typeof FIREBASE_CONFIG === 'undefined') throw new Error('Firebase 설정이 없습니다');
          set('connecting');
          const [app, au, fs] = await Promise.all([import(`${SDK}firebase-app.js`), import(`${SDK}firebase-auth.js`), import(`${SDK}firebase-firestore.js`)]);
          fb = { ...au, ...fs };
          const a = app.initializeApp(FIREBASE_CONFIG);
          auth = au.getAuth(a); db = fs.getFirestore(a);
          fb.onAuthStateChanged(auth, onUser);
        })().catch((e) => { loading = null; fb = auth = db = null; set('error', '서버에 연결하지 못했어요. 인터넷을 확인해 주세요'); throw e; });
      }
      return loading;
    },

    /** 커뮤니티용: Firestore 를 준비해서 { fb, db, user } 를 돌려준다 (로그인하지 않아도 읽기는 돼요) */
    async store() { await A.ready(); return { fb, db, user }; },
    _webUrl: WEB_URL,
    /** 테스트용: 가짜 Firebase 를 넣는다 */
    _use(f, a, d) { fb = f; auth = a; db = d; loading = Promise.resolve(); fb.onAuthStateChanged(auth, onUser); },
  };

  function set(status, error = '') { A.status = status; A.error = error; listeners.forEach((f) => f()); }
  const deviceLabel = () => (window.moumAndroid ? 'Android 앱' : window.moumDesktop ? 'PC 앱' : '웹');
  const ref = () => fb.doc(db, 'users', user.uid);

  function authError(e) {
    const m = {
      'auth/invalid-email': '이메일 형식이 올바르지 않아요',
      'auth/missing-password': '비밀번호를 입력해 주세요',
      'auth/weak-password': '비밀번호는 6자 이상이어야 해요',
      'auth/email-already-in-use': '이미 가입된 이메일이에요. 로그인해 주세요',
      'auth/invalid-credential': '이메일 또는 비밀번호가 맞지 않아요',
      'auth/wrong-password': '이메일 또는 비밀번호가 맞지 않아요',
      'auth/user-not-found': '이메일 또는 비밀번호가 맞지 않아요',
      'auth/too-many-requests': '시도가 너무 많아요. 잠시 뒤에 다시 해 주세요',
      'auth/network-request-failed': '인터넷 연결을 확인해 주세요',
      'auth/operation-not-allowed': 'Firebase 콘솔에서 이 로그인 방식(이메일/비밀번호 · 이메일 링크 · 익명)을 켜야 해요',
      'auth/credential-already-in-use': '이미 다른 계정에 연결된 이메일이에요. 로그인해 주세요',
      'auth/requires-recent-login': '보안을 위해 다시 로그인한 뒤 시도해 주세요',
      'auth/invalid-action-code': '링크가 만료됐거나 이미 사용됐어요. 새 링크를 받아 주세요',
      'auth/expired-action-code': '링크가 만료됐어요. 새 링크를 받아 주세요',
      'auth/unauthorized-continue-uri': 'Firebase 콘솔의 승인된 도메인에 이 사이트 도메인을 추가해야 해요',
    }[e && e.code];
    return new Error(m || `로그인에 실패했어요 (${(e && (e.code || e.message)) || '알 수 없는 오류'})`);
  }

  function onUser(u) {
    if (unsub) { unsub(); unsub = null; }
    clearTimeout(pushT);
    user = u || null;
    try { if (u) localStorage.setItem(HINT, '1'); else localStorage.removeItem(HINT); } catch (e) { /* 무시 */ }
    if (!u) { set('off'); return; }
    set('syncing');
    // 실시간 구독: 처음 받을 때 이 기기 기록과 합치고, 이후 다른 기기에서 바뀌면 받는다
    unsub = fb.onSnapshot(ref(), { includeMetadataChanges: false }, (snap) => {
      if (snap.metadata && snap.metadata.hasPendingWrites) return; // 내가 방금 쓴 것
      const remote = snap.exists() ? cleanMinigames(snap.data().minigames) : {};
      const merged = mergeMinigames(Store.data.minigames, remote);
      if (JSON.stringify(merged) !== JSON.stringify(cleanMinigames(Store.data.minigames))) {
        Store.setMinigames(merged);
        if (A.onApplied) A.onApplied();
      }
      // 합친 결과가 서버와 다르면(이 기기에 더 좋은 기록이 있으면) 올린다
      let shopChanged = false;
      if (snap.exists() && window.Shop && snap.data().shop) { try { shopChanged = Shop.merge(snap.data().shop); } catch (e) { /* 무시 */ } }
      if (shopChanged || (window.Shop && JSON.stringify(Shop.snapshot()) !== JSON.stringify((snap.exists() && snap.data().shop) || null))) schedulePush(0);
      else if (JSON.stringify(merged) !== JSON.stringify(remote)) schedulePush(0); else { A.lastAt = Date.now(); set('idle'); }
    }, (e) => {
      set(e && e.code === 'permission-denied' ? 'error' : 'offline',
        e && e.code === 'permission-denied' ? '서버가 기록 저장을 허용하지 않아요 (Firestore 규칙을 확인해 주세요)' : '인터넷이 연결되면 다시 동기화해요');
    });
  }

  function schedulePush(ms = PUSH_MS) { if (!user) return; clearTimeout(pushT); pushT = setTimeout(() => push().catch(() => {}), ms); }

  async function push() {
    if (!user) return;
    set('syncing');
    try {
      const doc = { minigames: cleanMinigames(Store.data.minigames), rev: Date.now(), device: deviceLabel(), app: 'game-box', updatedAt: fb.serverTimestamp() };
      try { await fb.setDoc(ref(), window.Shop ? { ...doc, shop: Shop.snapshot() } : doc); A.shopDenied = false; }
      catch (e) { if (e && e.code === 'permission-denied' && window.Shop) { A.shopDenied = true; await fb.setDoc(ref(), doc); } else throw e; } // 규칙에 shop 이 아직 없으면 기록만 올려요
      A.lastAt = Date.now(); set('idle');
    } catch (e) {
      set(e && e.code === 'permission-denied' ? 'error' : 'offline', e && e.code === 'permission-denied' ? '서버가 기록 저장을 허용하지 않아요 (Firestore 규칙을 확인해 주세요)' : '인터넷이 연결되면 다시 올려요');
      throw e;
    }
  }

  Store.onSave(() => schedulePush());
  // 상점은 이 파일보다 늦게 불러와져요. 느린 모바일에서 놓치지 않게 다 불러온 뒤에 연결해요
  const hookShop = () => { if (window.Shop && !hookShop.done) { hookShop.done = true; Shop.onChange(() => schedulePush()); } };
  hookShop(); document.addEventListener('DOMContentLoaded', hookShop); window.addEventListener('load', hookShop);
  window.addEventListener('online', () => { if (user && (A.status === 'offline')) schedulePush(0); });
  return A;
})();
