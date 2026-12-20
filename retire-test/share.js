/* 리메이트 은퇴 테스트 · 결과 v5 (2026.12.15)
   은퇴 청사진(비전보드)과 공유 카드를 그려요. 결과지와 비교 화면이 같이 써요.
   - 새 그림은 만들지 않고, 있는 그림(장소·집·하루 장면)만 써요.
   - 공유 카드에는 타이틀·핵심 욕구·해석 한 문장·장소 그림·테스트 주소만 담아요.
     내려놓고 싶은 것, 돈 이야기, 자세한 답은 넣지 않아요. */
(function () {
  'use strict';
  const RM = window.RM;
  const F = 'P, "Pretendard Variable", -apple-system, sans-serif';
  const INK = '#1f2a25', SAGE = '#5f7f6b', CREAM = '#faf7f0', SUBC = '#66706b', TERRA = '#b8653d';

  // 결과 첫 화면과 같은 타이틀 (첫 화면 문구와 똑같이 맞춰 두어요)
  const LIFE = { indep: '내 일의 주인으로|사는 날들', pace: '서두르지 않아도|되는 날들', people: '미뤄 둔 사람들 곁에|머무는 날들', selfin: '함께여도|나로 지내는 날들',
    new: '매일이 다시|처음인 날들', owneyes: '내 삶의 주인이|되는 날들', safe: '걱정 없이|흘러가는 날들', needed: '여전히 누군가에게|필요한 날들',
    give: '내 시간이 누군가에게|닿는 날들', earn: '내가 정한 만큼|일하고 버는 날들', make: '시간 가는 줄 모르고|빠져드는 날들', resttog: '좋아하는 사람 곁에서|쉬는 날들' };
  const ONE_L = { F: '내 삶의 주인이|되는 날들', R: '서두르지 않아도|되는 날들', A: '내가 고른 일로|채워지는 날들', L: '좋아하는 사람들과|가까운 날들',
    X: '매일 새로운 것을|만나는 날들', G: '누군가에게|보탬이 되는 날들', S: '걱정 없이|흘러가는 날들' };
  // v11: V2 분석 제목·발견한 마음을 그대로 써요
  const title = d => d.titleLines ? d.titleLines : (d.an.ins ? LIFE[d.an.ins.id] : d.an.mode === 'one' ? ONE_L[d.an.order[0]] : '아직 그려 가는|날들').split('|');
  const needs = d => { if (d.needs) return d.needs.slice(0, 3); const A = d.an; return A.ins ? A.ins.need.slice(0, 2) : A.mode === 'one' ? [A.order[0]].concat(A.sc[A.order[1]] >= A.sc[A.order[0]] * .75 ? [A.order[1]] : []) : []; };

  // 짧은 이름 (청사진에 쓰는 말)
  const PLACE = { '바닷가': '바닷가에서', '강이나 호수 가까이': '물가에서', '산과 숲, 한적한 시골': '숲과 시골에서', '생활이 편리한 도시': '도시에서', '지금 사는 익숙한 동네': '지금 사는 동네에서', '여러 곳을 오가며': '여러 곳을 오가며', '소중한 사람 가까이': '소중한 사람 가까이에서' };
  // 결과지 첫 그림과 같은 장소 그림. 다만 '소중한 사람 가까이'는 질문지 v2의 그림을 써서 '지금 동네'와 겹치지 않게 해요
  const PLACEPIC = { '소중한 사람 가까이': ['q9-family', 50, 50] };
  const placeImg = (d, wh) => PLACEPIC[wh] ? RM.img(PLACEPIC[wh][0]) : d.img;
  const HOMES = { '마당이나 자연이 가까운 집': '마당 있는 집', '작고 아늑한 집': '작고 아늑한 집', '일이나 작업을 할 공간이 있는 집': '작업 공간이 있는 집', '관리가 쉽고 편리한 집': '손이 덜 가는 집', '이웃과 가까이 어울리는 곳': '이웃이 가까운 집', '짐이 적은 가벼운 공간': '짐이 적은 집', '지금 살던 집 그대로': '살던 집 그대로' };
  const ACTS = { '쉬거나 아무것도 하지 않기': '아무것도 안 하기', '내 방식으로 일하고 돈 벌기': '내 방식으로 일하기', '만들기·예술·취미': '만들기·취미', '배우거나 읽기': '배우고 읽기',
    '걷기·운동·자연 즐기기': '걷기·자연', '음악·영화·게임 즐기기': '음악·영화', '먹고 요리하며 일상 누리기': '요리하며 누리기', '사람을 만나고 이야기하기': '사람 만나기',
    '가족과 시간 보내기': '가족과 시간', '돌보기·가르치기·돕기': '돕고 가르치기', '여행하거나 새로운 곳 가 보기': '새로운 곳 가기' };
  const WHOS = { '배우자나 연인': '곁에 있는 사람', '이웃이나 새로 만나는 사람들': '새 이웃', '혼자만의 시간': '혼자만의 시간' };
  // 질문지 v2에서 쓰던 그림 짝 (집·사람). 그대로 다시 써요
  const HOMEPIC = { '마당이나 자연이 가까운 집': ['q9-garden', 50, 50], '작고 아늑한 집': ['b-house', 50, 50], '일이나 작업을 할 공간이 있는 집': ['v2-house', 50, 50], '관리가 쉽고 편리한 집': ['x-apt', 50, 50],
    '이웃과 가까이 어울리는 곳': ['x-many', 50, 50], '짐이 적은 가벼운 공간': ['x-travel', 60, 50], '지금 살던 집 그대로': ['x-sofa', 50, 50] };
  const WHOPIC = { '혼자만의 시간': ['r-who-alone', 50, 50], '배우자나 연인': ['r-day-b1', 50, 38], '부모님': ['r-who-parents', 50, 22], '자녀': ['r-who-kids', 50, 26], '손주': ['r-who-grand', 50, 22],
    '친구': ['r-who-friends', 50, 22], '이웃이나 새로 만나는 사람들': ['x-people', 50, 50], '반려동물': ['r-who-pet', 50, 58] };
  const real = (S, id) => (S[id] || []).filter(x => x !== RM.UNK && x !== RM.HARD);

  // 청사진에 담을 것: 장소·공간·사람·활동·끝까지 지킬 것 (내려놓을 것·되찾을 것은 넣지 않아요)
  let board = function (d, S) {
    const wh = real(S, 'where')[0], hm = real(S, 'home')[0], wo = real(S, 'who'), ac = real(S, 'activity'), kp = real(S, 'keep')[0];
    const dayOf = lb => d.day.find(x => x.lb === lb);
    const aDay = ac.map(dayOf).find(Boolean), wDay = wo.map(dayOf).find(Boolean);
    const pos = p => p ? [p[1], p[2]] : [50, 50];
    return {
      title: title(d), needs: needs(d).map(k => RM.NAME[k]),
      place: { img: placeImg(d, wh), pos: [50, 50], label: wh ? PLACE[wh] || wh : '아직 정하지 않은 곳' },
      tiles: [
        { k: '이런 집에서', v: hm ? HOMES[hm] || hm : '아직 비워 둔 자리', img: hm && HOMEPIC[hm] ? RM.img(HOMEPIC[hm][0]) : RM.img('b-house'), pos: pos(HOMEPIC[hm]) },
        { k: '이런 걸 하며', v: ac.length ? ac.slice(0, 2).map(x => ACTS[x] || x).join(' · ') : '아직 비워 둔 자리', img: aDay ? aDay.img : RM.img('b-do'), alt: aDay && aDay.tmp, pos: [50, 45] },
        { k: '이 사람과', v: wo.length ? wo.slice(0, 2).map(x => WHOS[x] || x).join(', ') : '아직 비워 둔 자리', img: wDay ? wDay.img : (wo[0] && WHOPIC[wo[0]] ? RM.img(WHOPIC[wo[0]][0]) : RM.img('b-who')), alt: wDay && wDay.tmp, pos: wDay ? [50, 40] : pos(WHOPIC[wo[0]]) },
      ],
      keep: kp || '',
    };
  }

  /* ---------- 그리기 도구 ---------- */
  const load = (src, alt) => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { if (alt && alt !== src) load(alt).then(ok); else ok(null); }; i.src = src; });
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  function cover(g, im, x, y, w, h, r, pos = [50, 50]) {
    g.save(); rr(g, x, y, w, h, r); g.clip();
    if (im) { const sc = Math.max(w / im.width, h / im.height), iw = im.width * sc, ih = im.height * sc; g.drawImage(im, x + (w - iw) * pos[0] / 100, y + (h - ih) * pos[1] / 100, iw, ih); }
    else { g.fillStyle = '#e7e2d6'; g.fillRect(x, y, w, h); }
    g.restore();
  }
  const font = (g, s, w) => { g.font = `${w} ${s}px ${F}`; };
  // 제목이 길면 한 줄에 들어가도록 글자를 줄여요 (최소 48px)
  const fit = (g, ls, s, w, max) => { let z = s; while (z > 48) { font(g, z, w); if (ls.every(l => g.measureText(l).width <= max)) break; z -= 2; } return z; };
  function text(g, t, x, y, s, w, c, a = 'left') { font(g, s, w); g.fillStyle = c; g.textAlign = a; g.fillText(t, x, y); }
  function lines(g, t, s, w, max, n) {
    font(g, s, w); const out = []; let line = '';
    String(t).split(' ').forEach(word => { const tr = line ? line + ' ' + word : word; if (g.measureText(tr).width > max && line) { out.push(line); line = word; } else line = tr; });
    if (line) out.push(line);
    if (out.length > n) { out.length = n; let l = out[n - 1]; while (g.measureText(l + '…').width > max && l.length) l = l.slice(0, -1); out[n - 1] = l + '…'; }
    return out;
  }
  function pill(g, t, x, y, s, fill, color, stroke) {
    font(g, s, 700); const w = g.measureText(t).width + s * 1.4, h = s * 1.9;
    rr(g, x, y, w, h, h / 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
    text(g, t, x + s * .7, y + h * .68, s, 700, color); return w;
  }
  const plain = h => String(h || '').replace(/<br>/g, ' ').replace(/<[^>]+>/g, '');
  async function fontsReady() { try { await Promise.all(['800 60px', '700 30px', '600 30px', '500 30px'].map(w => document.fonts.load(`${w} ${F}`))); } catch (_) {} }

  /* ---------- 은퇴 청사진 (1080 × 1560) ----------
     맨 위 타이틀과 욕구 → 큰 그림(살 곳) → 작은 그림 셋(집·하는 일·사람) → 끝까지 지킬 것 */
  /* ---------- v13 은퇴 청사진 = 저장·공유하는 결과 카드 (1080 × 1350, SNS 4:5) ----------
     순서: ReMate · 나의 은퇴 청사진 → 제목 → 대표 그림 1장 → 핵심 욕구 → 사는 곳 · 하고 싶은 일 · 함께할 사람(작은 아이콘 + 한 문장)
     자세한 답·덜어낼 것·돈 이야기는 넣지 않아요. 새 그림은 쓰지 않고, 아이콘은 선으로 그려요. */
  const hasB = w => { const c = String(w).charCodeAt(String(w).length - 1) - 44032; return c >= 0 && c < 11172 && c % 28 ? c % 28 : 0; };
  const jo = (w, a, b) => hasB(w) ? a : b;                       // 과/와, 을/를
  const ro = w => { const b = hasB(w); return !b || b === 8 ? '로' : '으로'; };   // 받침 없거나 ㄹ이면 '로'
  const list = xs => xs.join(', ');   // '와/과'가 겹치지 않게 쉼표로 이어요
  const pick = (S, id) => (S[id] || []).filter(x => x && !/모르겠|떠오르는|딱히/.test(x));
  const PL2 = { '지금 사는 익숙한 동네': '지금 사는 익숙한 동네에서', '생활이 편리한 도시': '생활이 편리한 도시에서', '바닷가': '바닷가에서', '강이나 호수 가까이': '강이나 호수 가까이에서', '산과 숲 가까운 한적한 마을': '산과 숲 가까운 한적한 마을에서', '여러 도시나 나라를 오가며': '여러 도시와 나라를 오가며' };
  const HM2 = { '편리한 아파트': '편리한 아파트', '작고 아늑한 집': '작고 아늑한 집', '마당이 있거나 자연이 보이는 집': '마당이나 자연이 보이는 집', '나만의 작업실이 있는 집': '나만의 작업실이 있는 집', '여행지마다 다른 공간': '여행지마다 다른 공간', '지금 살고 있는 집 그대로': '지금 사는 집' };
  const AC2 = { '내가 선택한 일이나 사업': '내가 고른 일', '글쓰기, 그림, 만들기 등 창작': '글쓰기와 그림 같은 창작', '운동이나 산책': '산책과 운동', '새로운 것을 배우기': '새로운 배움', '여행이나 새로운 장소 탐방': '새로운 곳으로 떠나는 여행', '가족이나 친구와 일상 나누기': '가까운 사람과 나누는 일상', '누군가에게 도움이 되는 활동': '누군가에게 보탬이 되는 일', '느긋하게 쉬고 취미를 즐기기': '느긋한 쉼과 취미' };
  const WH2 = { '배우자 또는 연인': '사랑하는 사람', '자녀': '자녀', '손주': '손주', '부모님': '부모님', '오래된 친구': '오랜 친구', '새롭게 만나거나 관심사가 같은 사람들': '관심사가 같은 새 친구들', '반려동물': '반려동물' };
  const VL2 = { '내가 원하는 대로 선택할 수 있는 자유': '스스로 선택하는 자유', '돈 걱정 없는 안정적인 생활': '돈 걱정 없는 생활', '내가 해냈다는 성취감': '해냈다는 성취감',
    '나의 가치와 노력을 인정받는 것': '내 노력을 알아봐 주는 것', '소중한 사람과 함께하는 시간': '소중한 사람과의 시간', '건강과 나를 돌보는 일상': '나를 돌보는 일상',
    '새로운 가능성과 경험': '새로운 경험', '누군가에게 도움이 되는 삶': '누군가에게 보탬이 되는 삶', '마음의 여유와 충분한 휴식': '마음의 여유' };
  function story(S) {
    const wh = pick(S, 'where')[0], hm = pick(S, 'home')[0], pl = PL2[wh];
    // v15: '생활이 편리한 도시에서 편리한 아파트'처럼 같은 말이 겹치지 않게
    let h = HM2[hm], pl2 = pl; if (pl && h && /편리한/.test(pl) && /^편리한 /.test(h)) { h = h.replace(/^편리한 /, ''); pl2 = pl.replace(/에서$/, '의'); }
    let place;
    if (pl && h) place = hm === '여행지마다 다른 공간' ? `${pl} 여행지마다 다른 공간에 머물러요` : hm === '지금 살고 있는 집 그대로' ? `${pl} 지금 사는 집 그대로 지내요`
      : wh === '여러 도시나 나라를 오가며' ? `${pl} 지내고, 돌아올 곳은 ${h}${jo(h, '이에요', '예요')}` // v16: 오가며 사는데 '집에 살아요'는 어색해서 '돌아올 곳'으로 이어요
      : `${pl2} ${h}에 살아요`;
    else if (pl) place = `${pl} 지내요`;
    else if (h) place = hm === '지금 살고 있는 집 그대로' ? '지금 사는 집에서 그대로 지내요' : hm === '여행지마다 다른 공간' ? '여행지마다 다른 공간에 머물러요' : `${h}에 살아요`;
    else place = '어디서 살지는 천천히 정해도 괜찮아요';
    const ac = pick(S, 'activity').map(x => AC2[x] || x);
    const act = ac.length ? `하루를 ${list(ac)}${ro(ac[ac.length - 1])} 채워요` : '하루를 무엇으로 채울지 천천히 찾아가요';
    const wo = pick(S, 'who'), alone = wo.includes('나 혼자만의 시간'), ppl = wo.filter(x => x !== '나 혼자만의 시간').map(x => WH2[x] || x);
    const tail = ppl.length ? list(ppl) + jo(ppl[ppl.length - 1], '과', '와') : '';
    const who = ppl.length ? (alone ? `${tail} 함께하고, 혼자만의 시간도 지켜요` : `${tail} 함께해요`) : alone ? '혼자만의 시간을 넉넉히 누려요' : '누구와 함께할지는 천천히 정해도 괜찮아요';
    // v17: 네 번째 줄 — 놓치고 싶지 않은 것(가치)
    const vs = pick(S, 'value').map(x => VL2[x] || x);
    const val = vs.length ? `${list(vs)}${jo(vs[vs.length - 1], '을', '를')} 가장 소중히 여겨요` : '가장 소중한 것은 천천히 찾아가도 괜찮아요';
    return [{ k: '살고 싶은 곳', v: place, ic: 'pin' }, { k: '하고 싶은 일', v: act, ic: 'spark' }, { k: '함께하고 싶은 사람', v: who, ic: 'ppl' }, { k: '중요하게 생각하는 가치', v: val, ic: 'heart' }];
  }
  board = (d, S) => ({ title: title(d), needs: needs(d).map(k => RM.NAME[k]), rows: story(S || {}) });
  function icon(g, kind, cx, cy) {
    g.beginPath(); g.arc(cx, cy, 30, 0, Math.PI * 2); g.fillStyle = '#EAF2EE'; g.fill();
    g.save(); g.strokeStyle = '#2F5D50'; g.fillStyle = '#2F5D50'; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    if (kind === 'pin') { g.arc(cx, cy - 4, 10, Math.PI * .8, Math.PI * 2.2); g.lineTo(cx, cy + 14); g.closePath(); g.stroke(); g.beginPath(); g.arc(cx, cy - 4, 3.2, 0, Math.PI * 2); g.fill(); }
    else if (kind === 'spark') { const r = 14, q = 4; g.moveTo(cx, cy - r); g.quadraticCurveTo(cx + q, cy - q, cx + r, cy); g.quadraticCurveTo(cx + q, cy + q, cx, cy + r); g.quadraticCurveTo(cx - q, cy + q, cx - r, cy); g.quadraticCurveTo(cx - q, cy - q, cx, cy - r); g.stroke(); }
    else { g.arc(cx - 6, cy - 6, 5.5, 0, Math.PI * 2); g.moveTo(cx + 15.5, cy - 4); g.arc(cx + 10, cy - 4, 5.5, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(cx - 6, cy + 14, 10, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(cx + 10, cy + 15, 8.5, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    g.restore();
  }
  async function drawBoard(d, S) {
    await fontsReady();
    const B = board(d, S), W = 1080, H = 1350, X = 70, CW = W - 140, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
    // 1. 브랜드
    text(g, 'ReMate', X, 96, 32, 800, INK); font(g, 32, 800); const bw = g.measureText('ReMate').width;
    text(g, '나의 은퇴 청사진', X + bw + 16, 96, 26, 600, SAGE);
    // 2. 제목
    const ts = Math.min(fit(g, B.title, 62, 800, CW), 62); let y = 176;
    B.title.forEach((t, i) => text(g, t, X, y + i * ts * 1.24, ts, 800, INK)); y += (B.title.length - 1) * ts * 1.24 + 40;
    // 아래 세 줄 높이를 먼저 재고, 남는 만큼 그림을 크게
    const TX = X + 96, TW = CW - 96 - 28;
    const rows = B.rows.map(r => ({ ...r, L: lines(g, r.v, 34, 700, TW, 2) }));
    const rowsH = rows.reduce((a, r) => a + 46 + r.L.length * 46 + 22, 0), foot = 150, pillH = B.needs.length ? 57 + 26 : 0;
    const IH = Math.max(340, Math.min(560, H - foot - y - pillH - 30 - rowsH - 24));
    // 3. 대표 그림
    const im = await load(placeImg(d, (S && S.where || [])[0]));
    cover(g, im, X, y, CW, IH, 28, [50, 50]); y += IH + 26;
    // 4. 핵심 욕구
    if (B.needs.length) { let x = X; B.needs.forEach((n, i) => { x += pill(g, n, x, y, 30, i ? null : '#2F5D50', i ? '#2F5D50' : '#fff', i ? '#2F5D50' : null) + 12; }); y += 57 + 30; }
    // 5. 사는 곳 · 하고 싶은 일 · 함께할 사람
    rows.forEach((r, i) => {
      if (i) { g.fillStyle = '#e8e2d6'; g.fillRect(TX, y - 12, CW - 96, 2); }
      icon(g, r.ic, X + 30, y + 40);
      text(g, r.k, TX, y + 26, 24, 700, SAGE);
      r.L.forEach((l, j) => text(g, l, TX, y + 70 + j * 46, 34, 700, INK));
      y += 46 + r.L.length * 46 + 22;
    });
    // 6. 다른 사람을 부르는 말
    g.fillStyle = '#e3ddd2'; g.fillRect(X, H - foot, CW, 2);
    text(g, '당신은 어떤 은퇴를 꿈꾸나요?', X, H - 88, 36, 800, INK);
    text(g, RM.CFG.SITE, X, H - 44, 28, 600, TERRA);
    text(g, 'ReMate 은퇴 테스트 · 질문 10개', W - X, H - 44, 24, 600, SUBC, 'right');
    return cv;
  }

  /* ---------- 공유 카드 (1080 × 1350, 메신저·SNS 4:5) ----------
     그림 위에 타이틀 → 핵심 욕구 → 해석 한 문장 → "당신은 어떤 은퇴를 꿈꾸나요?" + 주소 */
  async function drawCard(d, S) {
    await fontsReady();
    const W = 1080, H = 1350, IH = 800, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
    const im = await load(placeImg(d, real(S || {}, 'where')[0]));
    cover(g, im, 0, 0, W, IH, 0, [50, 50]);
    let gr = g.createLinearGradient(0, 0, 0, 220); gr.addColorStop(0, '#0008'); gr.addColorStop(1, '#0000'); g.fillStyle = gr; g.fillRect(0, 0, W, 220);
    gr = g.createLinearGradient(0, IH - 420, 0, IH); gr.addColorStop(0, '#14100c00'); gr.addColorStop(1, '#14100ce6'); g.fillStyle = gr; g.fillRect(0, IH - 420, W, 420);
    text(g, 'ReMate', 70, 100, 40, 800, '#fff'); text(g, '은퇴 테스트', 222, 100, 28, 600, '#ffffffcc');
    const T = title(d);
    text(g, '나의 은퇴는', 70, IH - 70 - T.length * 92, 34, 600, '#ffffffd9');
    const ts = fit(g, T, 78, 800, W - 140); T.forEach((t, i) => text(g, t, 70, IH - 60 - (T.length - 1 - i) * 92, ts, 800, '#fff'));
    let x = 70; needs(d).forEach((k, i) => { x += pill(g, RM.NAME[k], x, IH + 44, 32, i ? null : INK, i ? INK : '#fff', i ? INK : null) + 14; });
    const L = lines(g, plain(d.cardLine || d.big), 42, 700, W - 140, 3);
    L.forEach((l, i) => text(g, l, 70, IH + 196 + i * 60, 42, 700, '#3c4a42'));
    g.fillStyle = '#e3ddd2'; g.fillRect(70, H - 168, W - 140, 2);
    text(g, '당신은 어떤 은퇴를 꿈꾸나요?', 70, H - 98, 40, 800, INK);
    text(g, RM.CFG.SITE, 70, H - 48, 30, 600, TERRA);
    text(g, '질문 10개로 알아봐요', W - 70, H - 48, 26, 600, SUBC, 'right');
    return cv;
  }
  const toFile = (cv, name) => new Promise((ok, no) => { try { cv.toBlob(b => b ? ok(new File([b], name, { type: 'image/png' })) : no(new Error('blob')), 'image/png'); } catch (e) { no(e); } });

  window.RMS = { board, drawBoard, drawCard, toFile, title, needs };
})();
