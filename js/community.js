/* 커뮤니티: 닉네임 · 게임별 랭킹 · 게시판 (Firestore). 읽기는 누구나, 쓰기는 이메일로 로그인한 사람만(게스트 제외).
 *   profiles/{uid}              { nick, updatedAt }
 *   ranks/{게임 id}/entries/{uid} { uid, nick, score, at }   — 게임마다 내 기록 하나
 *   board/{글 id}               { uid, nick, text, at }
 * 규칙은 firestore.rules. 랭킹 점수는 기기에서 올리는 값이라 친목용이에요(조작 가능).
 */
const Community = (() => {
  const NICK_KEY = 'moum.nick';
  const err = (e) => new Error(e && e.code === 'permission-denied' ? '서버 규칙이 이 동작을 허용하지 않아요 (Firestore 규칙을 게시했는지 확인해 주세요)' : e && e.code === 'failed-precondition' ? '서버 설정(색인)이 더 필요해요' : '불러오지 못했어요. 인터넷을 확인해 주세요');
  const can = () => !!(Account.user && !Account.anon);
  const C = {
    // 닉네임은 계정(uid)별로 기억한다. 다른 계정이나 로그아웃 상태에선 보이지 않는다
    get nick() { try { return Account.user && localStorage.getItem(NICK_KEY + 'Uid') === Account.user.uid && !(localStorage.getItem(NICK_KEY) || '').includes('@') ? localStorage.getItem(NICK_KEY) || '' : ''; } catch (e) { return ''; } },
    can,
    async setNick(nick) {
      nick = String(nick || '').trim();
      if (nick.length < 2 || nick.length > 12) throw new Error('닉네임은 2~12자로 정해 주세요');
      if (nick.includes('@')) throw new Error('닉네임에는 @를 쓸 수 없어요 (이메일이 공개되지 않게 막아요)');
      if (!can()) throw new Error('이메일로 로그인한 뒤에 정할 수 있어요');
      const { fb, db, user } = await Account.store();
      try { await fb.setDoc(fb.doc(db, 'profiles', user.uid), { nick, updatedAt: fb.serverTimestamp() }); } catch (e) { throw err(e); }
      try { localStorage.setItem(NICK_KEY, nick); localStorage.setItem(NICK_KEY + 'Uid', user.uid); } catch (e) { /* 무시 */ }
    },
    /** 로그인하면 서버의 닉네임을 불러온다 */
    async loadNick() {
      if (!Account.user) return '';
      try { const { fb, db, user } = await Account.store(); const s = await fb.getDoc(fb.doc(db, 'profiles', user.uid)); if (s.exists() && !String(s.data().nick).includes('@')) { try { localStorage.setItem(NICK_KEY, s.data().nick); localStorage.setItem(NICK_KEY + 'Uid', user.uid); } catch (e) { /* 무시 */ } return s.data().nick; } } catch (e) { /* 무시 */ }
      return C.nick;
    },
    /** 게임 하나의 상위 20명 */
    async ranking(game) {
      const { fb, db } = await Account.store();
      const low = !!MG_LOWER_IS_BETTER[game];
      try {
        const s = await fb.getDocs(fb.query(fb.collection(db, 'ranks', game, 'entries'), fb.orderBy('score', low ? 'asc' : 'desc'), fb.limit(20)));
        return s.docs.map((d) => d.data());
      } catch (e) { throw err(e); }
    },
    /** 내 최고 기록을 랭킹에 올린다 (games: 올릴 게임 id 목록) */
    async submit(games) {
      if (!can()) throw new Error('이메일로 로그인한 뒤에 올릴 수 있어요');
      const nick = C.nick; if (!nick) throw new Error('먼저 닉네임을 정해 주세요');
      const { fb, db, user } = await Account.store(); let n = 0;
      for (const g of games) {
        const r = (Store.data.minigames || {})[g]; if (!r || !Number.isFinite(r.score)) continue;
        try { await fb.setDoc(fb.doc(db, 'ranks', g, 'entries', user.uid), { uid: user.uid, nick, score: r.score, at: fb.serverTimestamp() }); n++; } catch (e) { throw err(e); }
      }
      return n;
    },
    async posts() {
      const { fb, db } = await Account.store();
      try { const s = await fb.getDocs(fb.query(fb.collection(db, 'board'), fb.orderBy('at', 'desc'), fb.limit(50))); return s.docs.map((d) => ({ id: d.id, ...d.data() })); } catch (e) { throw err(e); }
    },
    async post(text) {
      text = String(text || '').trim();
      if (!text) throw new Error('내용을 적어 주세요');
      if (text.length > 200) throw new Error('200자까지 쓸 수 있어요');
      if (!can()) throw new Error('이메일로 로그인한 뒤에 쓸 수 있어요');
      if (!C.nick) throw new Error('먼저 닉네임을 정해 주세요');
      const { fb, db, user } = await Account.store();
      try { await fb.addDoc(fb.collection(db, 'board'), { uid: user.uid, nick: C.nick, text, at: fb.serverTimestamp() }); } catch (e) { throw err(e); }
    },
    async remove(id) { const { fb, db } = await Account.store(); try { await fb.deleteDoc(fb.doc(db, 'board', id)); } catch (e) { throw err(e); } },
  };
  return C;
})();
