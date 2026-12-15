/* 장터: 에디터로 만든 게임(또는 팩)을 코인을 붙여 올리고 사고팔아요.
 *  - 올리기: listings/{id} (올린 사람만 지울 수 있어요)
 *  - 사기: sales/{글id_내uid} 를 한 번 만들고(같은 글은 한 번만), 내 코인을 내요 → 코드를 가져와요
 *  - 받기: 파는 사람이 앱을 열 때 sales 에서 아직 안 받은 거래를 찾아 코인을 받고 claimed 로 표시해요
 * 코인은 이 앱에서 계산해요(서버가 코인 잔액을 검증하지는 않아요). 규칙은 firestore.rules 의 listings · sales. */
(() => {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const st = { listings: [], mine: new Set(), bought: new Set(), offersIn: [], offersOut: {}, loading: false, msg: '', earned: 0, ready: false };
  const toast = (m) => { st.msg = m; if (window.__toast) window.__toast(m); changed(); };
  const changed = () => window.dispatchEvent(new Event('market-change'));
  const acct = () => (typeof Account !== 'undefined' && Account.user && !Account.anon ? Account : null);
  const FREE = 0;

  async function refresh() {
    const A = acct(); if (!A) { st.listings = []; st.ready = true; changed(); return; }
    st.loading = true; changed();
    try {
      const x = await A.fs(); if (!x) return; const { fb, db, user } = x;
      const q = fb.query(fb.collection(db, 'listings'), fb.orderBy('at', 'desc'), fb.limit(40));
      const snap = await fb.getDocs(q);
      st.listings = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      st.mine = new Set(st.listings.filter((l) => l.ownerUid === user.uid).map((l) => l.id));
      const bs = await fb.getDocs(fb.query(fb.collection(db, 'sales'), fb.where('buyerUid', '==', user.uid)));
      st.bought = new Set(bs.docs.map((d) => d.data().listingId));
      const oin = await fb.getDocs(fb.query(fb.collection(db, 'offers'), fb.where('sellerUid', '==', user.uid)));
      st.offersIn = oin.docs.map((d) => ({ id: d.id, ...d.data() })).filter((o) => o.status === 'open');
      const oout = await fb.getDocs(fb.query(fb.collection(db, 'offers'), fb.where('buyerUid', '==', user.uid)));
      st.offersOut = {}; oout.docs.forEach((d) => { const o = d.data(); st.offersOut[o.listingId] = o; });
      await settle(x);
    } catch (e) { st.msg = '장터를 불러오지 못했어요 (Firestore 규칙에 listings · sales 를 게시했는지 확인해 주세요)'; }
    st.loading = false; st.ready = true; changed();
  }

  /** 내 글이 팔린 거래에서 코인을 받아요 (받았다고 먼저 표시한 뒤 코인을 줘요) */
  async function settle(x) {
    x = x || await (acct() ? acct().fs() : null); if (!x || !window.Shop) return;
    const { fb, db, user } = x;
    const snap = await fb.getDocs(fb.query(fb.collection(db, 'sales'), fb.where('sellerUid', '==', user.uid), fb.where('claimed', '==', false)));
    for (const d of snap.docs) {
      const s = d.data();
      try { await fb.updateDoc(d.ref, { claimed: true }); } catch (e) { continue; }
      if (s.price > 0) { Shop.credit(s.price, `장터 판매 · ${String(s.name || '').slice(0, 20)}`); st.earned += s.price; }
    }
    if (snap.docs.length) { toast(`장터에서 팔린 게임 ${snap.docs.length}건 · 코인 ${st.earned} 받았어요`); }
  }

  async function sell(what, price, title) {
    const A = acct(); if (!A) { toast('로그인한 계정(게스트 말고 이메일)이 필요해요'); return; }
    const E = window.EDITOR; if (!E) return;
    price = Math.round(Number(price)); if (!(price >= 0 && price <= 1000)) { toast('가격은 0~1000 코인이에요 (0 이면 무료로 나눠요)'); return; }
    const list = E.list(); if (!list.length) { toast('먼저 에디터에서 게임을 만들어 주세요'); return; }
    let code; let count; let name;
    if (what === 'all') { name = (title || '').trim().slice(0, 40) || '내 게임팩'; code = E.packCode(name); count = list.length; } else { const g = list.find((x) => x.id === what); if (!g) return; name = (title || g.name).trim().slice(0, 40); code = E.codeOf(g.id); count = 1; }
    if (!code || code.length > 60000) { toast('코드가 너무 커서 올릴 수 없어요'); return; }
    try {
      const x = await A.fs(); const { fb, db, user } = x;
      const owner = (E.maker() || (user.email || '').split('@')[0] || '제작자').slice(0, 20);
      await fb.addDoc(fb.collection(db, 'listings'), { ownerUid: user.uid, ownerName: owner, name, price, code, count, at: fb.serverTimestamp() });
      toast('장터에 올렸어요'); refresh();
    } catch (e) { toast('올리지 못했어요. 규칙을 게시했는지 확인해 주세요'); }
  }

  async function buy(id) {
    const A = acct(); if (!A) { toast('로그인한 계정(게스트 말고 이메일)이 필요해요'); return; }
    const l = st.listings.find((x) => x.id === id); if (!l) return;
    if (l.ownerUid === A.user.uid) { toast('내가 올린 글이에요'); return; }
    if (st.bought.has(id)) { if (confirm('이미 산 글이에요. 코드를 다시 가져올까요? (코인은 안 들어요)')) window.EDITOR.importCode(l.code, false); return; }
    const of = st.offersOut[id]; const price = of && of.status === 'accepted' && of.price < l.price ? of.price : l.price;
    if (price > 0 && !(window.Shop && Shop.coins >= price)) { toast('코인이 모자라요'); return; }
    if (!confirm(`"${l.name}" (${l.count}개) · ${l.ownerName}님 · ${price ? price + '코인' : '무료'}${price < l.price ? ' (수락된 제안가)' : ''} 으로 가져올까요?`)) return;
    try {
      const x = await A.fs(); const { fb, db, user } = x;
      await fb.setDoc(fb.doc(db, 'sales', `${id}_${user.uid}`), { listingId: id, buyerUid: user.uid, sellerUid: l.ownerUid, price, name: String(l.name).slice(0, 40), claimed: false, at: fb.serverTimestamp() });
    } catch (e) { toast('거래하지 못했어요. 규칙을 게시했는지 확인해 주세요'); return; }
    if (price > 0 && !Shop.pay(price, `장터 구매 · ${String(l.name).slice(0, 20)}`)) { toast('코인이 모자라요'); return; }
    st.bought.add(id);
    const ok = window.EDITOR.importCode(l.code, false);
    toast(ok ? '가져왔어요! 게임 목록의 "내가 만든 게임"에서 해 보세요' : '가져오지 못했어요 (내 게임이 가득 찼는지 확인해 주세요)');
    refresh();
  }

  async function offer(id) {
    const A = acct(); if (!A) { toast('로그인한 계정이 필요해요'); return; }
    const l = st.listings.find((x) => x.id === id); if (!l || l.ownerUid === A.user.uid || l.price <= 0) return;
    const v = window.prompt(`"${l.name}" 에 제안할 가격 (0 ~ ${l.price - 1} 코인). 올린 사람이 수락하면 그 가격에 살 수 있어요.`, String(Math.max(0, Math.floor(l.price * 0.7))));
    if (v === null) return; const price = Math.round(Number(v)); if (!(price >= 0 && price < l.price)) { toast(`0 ~ ${l.price - 1} 사이로 적어 주세요`); return; }
    try { const { fb, db, user } = await A.fs(); await fb.setDoc(fb.doc(db, 'offers', `${id}_${user.uid}`), { listingId: id, buyerUid: user.uid, sellerUid: l.ownerUid, price, name: String(l.name).slice(0, 40), status: 'open', at: fb.serverTimestamp() }); toast('가격을 제안했어요'); refresh(); } catch (e) { toast('제안하지 못했어요. 규칙을 게시했는지 확인해 주세요'); }
  }

  async function respond(id, ok) {
    const A = acct(); if (!A) return;
    try { const { fb, db } = await A.fs(); await fb.updateDoc(fb.doc(db, 'offers', id), { status: ok ? 'accepted' : 'declined' }); toast(ok ? '수락했어요. 사는 사람이 그 가격에 가져가요' : '거절했어요'); refresh(); } catch (e) { toast('처리하지 못했어요'); }
  }

  async function remove(id) {
    const A = acct(); if (!A || !confirm('장터에서 내릴까요?')) return;
    try { const { fb, db } = await A.fs(); await fb.deleteDoc(fb.doc(db, 'listings', id)); toast('내렸어요'); refresh(); } catch (e) { toast('내리지 못했어요'); }
  }

  window.MARKET = {
    refresh, settle: () => (acct() ? settle() : null),
    html() {
      const A = acct();
      if (!A) return `<div class="view-head"><h1>장터</h1></div><section class="panel"><p>에디터로 만든 게임을 코인을 붙여 사고팔 수 있어요. <b>이메일로 로그인한 계정</b>이 필요해요 (게스트 계정은 안 돼요). 설정에서 로그인해 주세요.</p><button class="btn primary" data-nav="settings">설정으로</button></section>`;
      if (!st.ready && !st.loading) setTimeout(refresh, 0);
      const mine = window.EDITOR ? window.EDITOR.list() : [];
      const rows = st.listings.map((l) => {
        const own = l.ownerUid === A.user.uid; const got = st.bought.has(l.id);
        return `<div class="ed-item"><div><b>${esc(l.name)}</b> <span class="muted small">· ${l.count > 1 ? `게임 ${l.count}개` : '게임 1개'} · ${esc(l.ownerName)}님 · ${l.price ? `🪙 ${l.price}` : '무료'}</span></div><div class="ed-btns">${own ? `<button class="btn sm ghost" data-act="mk-del" data-id="${l.id}">내리기</button>` : (() => { const of = st.offersOut[l.id]; const acc = of && of.status === 'accepted'; const tag = of && !got ? `<span class="muted small">내 제안 ${of.price}코인 · ${acc ? '수락됨' : of.status === 'declined' ? '거절됨' : '기다리는 중'}</span> ` : ''; return `${tag}${!got && l.price > 0 ? `<button class="btn sm ghost" data-act="mk-offer" data-id="${l.id}">가격 제안</button>` : ''}<button class="btn sm ${got ? 'ghost' : 'primary'}" data-act="mk-buy" data-id="${l.id}">${got ? '다시 가져오기' : acc ? `${of.price}코인에 사기` : l.price ? '사기' : '받기'}</button>`; })()}</div></div>`;
      }).join('');
      return `<div class="view-head"><h1>장터</h1><button class="btn sm" data-act="mk-refresh">새로고침</button></div>
        <section class="panel"><p class="muted small">에디터로 만든 게임을 코인을 붙여 올리고(받기), 다른 사람의 게임을 사요(주기). 팔린 코인은 내가 앱을 열 때 자동으로 들어와요. 코인 잔액은 이 앱이 계산하고 서버가 따로 검증하지는 않아요.</p>
        ${st.msg ? `<p class="small">${esc(st.msg)}</p>` : ''}
        <h4 class="sub">올리기</h4>
        ${mine.length ? `<div class="ed-bar"><label>무엇을 <select id="mkWhat"><option value="all">내 게임 전부 (팩 ${mine.length}개)</option>${mine.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select></label><label>이름 <input id="mkTitle" maxlength="40" placeholder="비우면 게임 이름"></label><label>가격(코인) <input id="mkPrice" type="number" min="0" max="1000" value="${FREE}" style="width:80px"></label></div><button class="btn primary" data-act="mk-sell">장터에 올리기</button>` : '<p class="muted small">에디터 탭에서 게임을 만들면 여기서 올릴 수 있어요.</p>'}
        ${st.offersIn.length ? `<h4 class="sub">받은 가격 제안 <span class="muted small">${st.offersIn.length}건</span></h4>${st.offersIn.map((o) => { const l = st.listings.find((x) => x.id === o.listingId); return `<div class="ed-item"><div><b>${esc(o.name)}</b> <span class="muted small">· 올린 가격 ${l ? l.price : '?'} → 제안 🪙 ${o.price}</span></div><div class="ed-btns"><button class="btn sm primary" data-act="mk-yes" data-id="${o.id}">수락</button><button class="btn sm ghost" data-act="mk-no" data-id="${o.id}">거절</button></div></div>`; }).join('')}` : ''}
        <h4 class="sub">장터 ${st.loading ? '<span class="muted small">불러오는 중…</span>' : ''}</h4>${rows || '<p class="muted small">아직 올라온 게임이 없어요.</p>'}</section>`;
    },
    act(name, d) {
      if (name === 'mk-refresh') return refresh();
      if (name === 'mk-sell') { const v = (id) => (document.getElementById(id) || {}).value; return sell(v('mkWhat'), v('mkPrice'), v('mkTitle')); }
      if (name === 'mk-buy') return buy(d.id);
      if (name === 'mk-del') return remove(d.id);
      if (name === 'mk-offer') return offer(d.id);
      if (name === 'mk-yes') return respond(d.id, true);
      if (name === 'mk-no') return respond(d.id, false);
    },
  };
  window.addEventListener('load', () => setTimeout(() => { if (acct()) settle().catch(() => {}); }, 6000));
})();
