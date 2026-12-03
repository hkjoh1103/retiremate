/* ===== 리메이트 계산기 모음 (/calculator/…) =====
   - 계산기 목록·검색 제목(CALC_LIST)과 화면(입력칸)·계산을 한곳에 둡니다.
   - tools/render_pages.js가 이 파일로 계산기 페이지를 미리 그려 둡니다(검색에 잘 걸리게).
   - 브라우저에서는 RemateCalc.init('peer')처럼 불러 계산을 연결합니다.
   - 은퇴 계산기(/)는 index.html에 그대로 있고, 여기서는 위쪽 탭만 같이 씁니다.
   - 금액은 모두 만원 단위로 계산합니다. */
(function (G) {
  const CALC_LIST = [
    { key: 'peer', path: '/calculator/peer/', basis: '2026년 가계금융복지조사 기준', try: '또래 자산 비교 계산기 써보기', tab: '또래 자산 비교', desc: '우리 집 자산, 또래와 비교하면 어디쯤일까',
      h1: '내 자산, 또래 사이에서 어디쯤일까?', lead: '또래 가구의 가운데(중앙값)·평균과 우리 집 순자산을 비교해요',
      seoTitle: '또래 자산 비교 계산기 — 나이별 순자산 평균·중앙값과 우리 집 비교 | 리메이트',
      seoDesc: '나이대와 순자산을 넣으면 2026년 가계금융복지조사의 나이대별 중앙값·평균과 비교해 보여줘요. 전체 가구에서 상위 몇 % 구간인지도 확인할 수 있어요.',
      image: '/assets/thumbs/net-worth-40s.jpg' },
    { key: 'goal', path: '/calculator/goal/', try: '목표 금액 모으기 계산기 써보기', tab: '목표 금액 모으기', desc: '목표 금액, 언제 모을 수 있을까',
      h1: '1억, 언제 모을 수 있을까?', lead: '목표 금액까지 걸리는 시간과, 기간 안에 모으려면 매달 얼마가 필요한지 계산해요',
      seoTitle: '목표 금액 모으기 계산기 — 1억 모으기, 목돈 모으기 몇 년 걸릴까? | 리메이트',
      seoDesc: '목표 금액, 지금 모은 돈, 매달 저축, 수익률을 넣으면 언제 모이는지 계산해요. 정해진 기간 안에 모으려면 매달 얼마씩 모아야 하는지도 보여줘요.',
      image: '/assets/thumbs/monthly-saving-retire-age.jpg' },
    { key: 'retire', path: '/', try: '은퇴 계산기 써보기', tab: '은퇴 계산기', desc: '모은 돈으로 몇 살까지 살 수 있을까' },
    { key: 'monthly', path: '/calculator/monthly/', try: '월 얼마 만들기 계산기 써보기', tab: '월 얼마 만들기', desc: '매달 받으려면 원금이 얼마 필요할까',
      h1: '매달 이만큼 들어오려면, 얼마가 필요할까?', lead: '이자·배당으로 매달 받고 싶은 돈에 필요한 원금을 계산해요',
      seoTitle: '월 100만 원 만들기 계산기 — 이자·배당으로 받으려면 원금 얼마? | 리메이트',
      seoDesc: '매달 받고 싶은 돈과 수익률을 넣으면 필요한 원금을 계산해요. 이자·배당 세금 15.4%를 뺀 세후 기준으로도 볼 수 있어요.',
      image: '/assets/thumbs/retire-with-1-billion.jpg' },
    { key: 'severance', path: '/calculator/severance/', basis: '2026년 세법 기준', try: '퇴직금 계산기 써보기', tab: '퇴직금 받는 방법', desc: '연금으로 받으면 세금이 얼마나 줄까',
      h1: '퇴직금, 한 번에 받을까 연금으로 받을까?', lead: '퇴직금을 IRP에서 연금으로 나눠 받으면 퇴직소득세가 얼마나 줄어드는지 계산해요',
      seoTitle: '퇴직금 세금 계산기 — 퇴직소득세, IRP 연금으로 받으면 얼마나 줄까? | 리메이트',
      seoDesc: '퇴직금과 근속연수를 넣으면 퇴직소득세를 계산하고, IRP로 옮겨 연금으로 나눠 받을 때 세금이 얼마나 줄어드는지(30~50% 감면) 기간별로 보여줘요.',
      image: '/assets/thumbs/severance-pay-tax.jpg' },
    { key: 'nhis', path: '/calculator/nhis/', basis: '2026년 피부양자 기준', try: '건보료 피부양자 계산기 써보기', tab: '건보료 피부양자', desc: '퇴직 후 가족 건강보험에 올라갈 수 있을까',
      h1: '퇴직 후 건보료, 가족 밑으로 들어갈 수 있을까?', lead: '소득과 재산을 넣으면 건강보험 피부양자 조건을 넘는지 확인해요',
      seoTitle: '건강보험 피부양자 조건 계산기 — 퇴직 후 소득·재산 기준 확인 | 리메이트',
      seoDesc: '퇴직 후 1년 소득, 이자·배당, 재산세 과세표준을 넣으면 건강보험 피부양자 조건(소득 2천만 원, 재산 과표 5억 4천만 원)을 넘는지 확인해요.',
      image: '/assets/thumbs/health-insurance-after-retirement.jpg' },
  ];
  const byKey = (k) => CALC_LIST.find((c) => c.key === k);
  const e = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 숫자 표시 ---------- */
  // 만원 단위 → "2억 8,384만 원"
  function won(v) {
    if (!Number.isFinite(v)) return '-';
    const neg = v < 0; let a = Math.round(Math.abs(v));
    const eok = Math.floor(a / 10000), man = a % 10000;
    const s = (eok ? eok.toLocaleString('ko-KR') + '억' : '') + (man ? (eok ? ' ' : '') + man.toLocaleString('ko-KR') + '만' : '');
    return (neg ? '-' : '') + (s || '0') + ' 원';
  }

  /* ---------- 헤더 메뉴 (모든 페이지 공통) ----------
     active: 계산기 key('peer'·'retire'…) / 'blog' / '' (없음)
     HeaderNav: PC 헤더. "계산기"에 마우스를 올리거나 눌러서 초점을 두면 계산기 목록이 펼쳐져요.
     MobileNav: 모바일 ☰ 안. "계산기"는 눌러서 접고 펴는 상위 메뉴, 그 아래 계산기 목록. */
  const CHEV_DOWN = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="rc-chev" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const CHEV_RIGHT = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="rc-chev" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  const NAV_LINK = 'flex h-full items-center border-b-2 border-transparent text-sm text-muted-foreground data-[status=active]:border-foreground data-[status=active]:font-semibold data-[status=active]:text-foreground';
  const isCalc = (a) => CALC_LIST.some((c) => c.key === a);
  const cur = (on) => (on ? ' data-status="active" aria-current="page"' : '');
  function HeaderNav(active) {
    return `<div class="rc-dd"><a class="${NAV_LINK} gap-1" href="/"${isCalc(active) ? ' data-status="active"' : ''} aria-haspopup="true">계산기${CHEV_DOWN}</a>
      <div class="rc-dd-panel" aria-label="계산기 목록">${CALC_LIST.map((c) =>
        `<a href="${c.path}"${c.key === active ? ' aria-current="page"' : ''}><b>${e(c.tab)}</b><span>${e(c.desc)}</span></a>`).join('')}</div></div>
      <a class="${NAV_LINK}" href="/blog/"${cur(active === 'blog')}>블로그</a>`;
  }
  function MobileNav(active) {
    const open = isCalc(active);
    return `<button type="button" class="rc-m1" data-acc aria-expanded="${open}" aria-controls="mnav-calc">계산기${CHEV_DOWN}</button>
      <div class="rc-m2" id="mnav-calc"${open ? '' : ' hidden'}>${CALC_LIST.map((c) =>
        `<a href="${c.path}"${c.key === active ? ' aria-current="page"' : ''}>${e(c.tab)}</a>`).join('')}</div>
      <a class="rc-m1" href="/blog/"${active === 'blog' ? ' aria-current="page"' : ''}>블로그${CHEV_RIGHT}</a>`;
  }
  // 계산기 페이지 맨 아래: 다른 계산기 바로가기
  function OtherCalcs(active) {
    return `<section class="mt-14 border-t border-border pt-10"><h2 class="text-xl font-bold sm:text-2xl">다른 계산기도 써보세요</h2>
      <div class="rc-others mt-5">${CALC_LIST.filter((c) => c.key !== active).map((c) =>
        `<a href="${c.path}"><b>${e(c.tab)}</b><span>${e(c.desc)}</span></a>`).join('')}</div></section>`;
  }

  /* ---------- 입력 부품 ---------- */
  const INPUT_CLS = 'num min-w-0 flex-1 rounded bg-field px-2 py-1 text-[15px] font-medium outline-none';
  function field(id, label, { unit = '만원', value = '', hint = '', quick } = {}) {
    return `<div class="min-w-0">
      <label for="${id}" class="mb-1.5 flex items-center gap-1 text-xs text-muted-foreground">${label}</label>
      <div class="flex items-center gap-2 rounded-lg border border-input bg-card px-2 py-1.5 focus-within:border-ring"><input id="${id}" type="number" step="any" min="0" inputmode="decimal" autocomplete="off" class="${INPUT_CLS}" value="${value}" data-default="${value}"><span class="shrink-0 text-sm">${unit}</span></div>
      ${unit === '만원' ? `<p class="rc-read" data-for="${id}"></p>` : ''}
      ${quick ? `<div class="rc-quick" data-for="${id}">${quick.map(([v, t]) => `<button type="button" data-set="${v}">${t}</button>`).join('')}</div>` : ''}
      ${hint ? `<p class="rc-hint">${hint}</p>` : ''}
    </div>`;
  }
  function chips(id, label, list, sel) {
    return `<div class="min-w-0"><p class="mb-1.5 text-xs text-muted-foreground" id="${id}-label">${label}</p>
      <div class="rc-chips" role="group" aria-labelledby="${id}-label" data-chips="${id}" data-default="${sel}">${list.map((t, i) =>
        `<button type="button" class="rc-chip" data-i="${i}" aria-pressed="${i === sel}">${t}</button>`).join('')}</div></div>`;
  }
  const section = (title, inner) => `<section class="border-t-2 border-foreground pt-3"><h2 class="mb-3 text-sm font-bold">${title}</h2><div class="space-y-5">${inner}</div></section>`;
  // 결과 아래: 다음 계산기 + 공유
  const next = (key, text, q = {}) => {
    const qs = new URLSearchParams({ ...q, from: 'calculator' }).toString();
    return `<a class="rc-next" href="${byKey(key).path}?${qs}">${text} →</a>`;
  };
  // 결과 공유하기: 문장 + (q가 있으면 결과를 담은 링크) / 링크 복사: 페이지 주소만
  // 결과 아래 버튼: 이미지로 저장(img가 있을 때) + 링크 복사.
  // 링크 복사는 q가 있으면 결과를 담은 링크(받은 사람에게 결과 한 장 화면), 없으면 페이지 주소만 복사해요.
  // 링크 복사: 지금 입력값을 담은 링크(?…&s=1). 받은 사람은 같은 결과 화면을 봐요.
  // 또래 비교는 금액 없이 나이대·구간만 담아요(DEF.peer.shareQuery)
  const shareRow = (text, q, img) => `<div class="rc-share">${img ? `<button type="button" data-save-img="${e(img)}">이미지로 저장</button>` : ''}<button type="button" data-share="">링크 복사</button></div>`;

  /* ---------- 결과 부품 (은퇴 계산기와 같은 틀: 디자인 시스템 5. 결과 요약 상자 · 제안 목록) ---------- */
  const UI = {
    title: (t) => `<div class="flex items-center justify-between"><h2 class="text-xl font-bold">${t}</h2></div>`,
    boxes: (...b) => `<div class="mt-4 space-y-3">${b.filter(Boolean).join('')}</div>`,
    // 핵심 숫자: 회색 바탕, 왼쪽 이름 / 오른쪽 큰 숫자. extra: 상자 안 그림(점, 막대 등)
    main: (label, value, sub, extra = '') => `<div class="rounded-xl bg-secondary p-5"><div class="flex items-center justify-between gap-4"><p class="text-sm">${label}</p><div class="text-right"><p class="num text-2xl font-extrabold sm:text-3xl">${value}</p>${sub ? `<p class="num text-sm font-semibold">${sub}</p>` : ''}</div></div>${extra}</div>`,
    // 비교 숫자: 초록(enough)·황토(short) 연한 바탕
    soft: (tone, label, value, sub = '') => `<div class="flex items-center justify-between gap-4 rounded-xl p-4 ${tone === 'short' ? 'bg-short-soft text-short' : 'bg-enough-soft text-enough'}"><p class="text-sm">${label}</p><div class="text-right text-foreground"><p class="num text-lg font-bold">${value}</p>${sub ? `<p class="num text-sm">${sub}</p>` : ''}</div></div>`,
    lead: (t, right = '') => `<div class="rc-leadrow mt-7"><p class="font-semibold">${t}</p>${right}</div>`,
    list: (rows) => `<ul class="mt-3">${rows.filter(Boolean).join('')}</ul>`,
    // 제안 목록 한 줄: 왼쪽 항목·설명 / 오른쪽 값·비교값 / 아래 한 줄
    row: (title, sub, value, base, tip) => `<li class="border-b border-border py-4"><div class="flex justify-between gap-4"><div class="min-w-0"><p class="font-semibold">${title}</p>${sub ? `<p class="text-xs text-muted-foreground">${sub}</p>` : ''}</div><div class="shrink-0 text-right"><p class="num font-bold">${value}</p>${base ? `<p class="num text-xs text-muted-foreground">${base}</p>` : ''}</div></div>${tip ? `<p class="mt-1 text-right text-sm text-muted-foreground">${tip}</p>` : ''}</li>`,
    note: (t) => `<p class="rc-note">${t}</p>`,
    chips: (attr, list, sel, unit) => `<span class="rc-chips">${list.map((y) => `<button type="button" class="rc-chip" ${attr}="${y}" aria-pressed="${y === sel}">${y}${unit}</button>`).join('')}</span>`,
  };

  /* ---------- 계산기 정의 ----------
     form: 입력칸 HTML / calc(v): 결과 HTML과 측정용 result
     v.num(id): 숫자(빈칸은 NaN), v.chip(id): 고른 칸 번호
     guide: 입력 전에 읽을 글 [slug, 설명] / related: 결과와 함께 읽을 글 */
  const DEF = {};

  // ===== 1. 또래 비교 =====
  // 나이대별 순자산 평균·중앙값 (만원): 2026년 가계금융복지조사 보도자료 통계표 8 순자산의 분포 (61쪽), 2026년 3월 말 기준
  const PEER_AGE = [['29세 이하', 8417, 4600], ['30대', 26785, 15460], ['40대', 52020, 29686], ['50대', 58848, 32320], ['60세 이상', 55833, 25570]];
  // 전체 가구 순자산 분위 경계값 (만원): 같은 보도자료 통계표 12 (66쪽). 위에서 10% = P90, 20% = P80 … 90% = P10
  const PEER_NAT = [[10, 119500], [20, 71600], [30, 47900], [40, 33868], [50, 24256], [60, 16595], [70, 10598], [80, 5333], [90, 1280]];
  const NET_ITEMS = [['nb_home', '사는 집 <small>시세</small>'], ['nb_cash', '예금·적금'], ['nb_inv', '투자 <small>주식·펀드·연금계좌 등</small>'], ['nb_dep', '전월세 보증금 <small>내가 맡긴 돈</small>'], ['nb_etc', '기타 <small>자동차, 다른 부동산 등</small>']];
  // 금액 줄: 0원부터 왼쪽→오른쪽, 우리 집(위)·가운데·평균(아래) 위치. 모두 정확한 금액이에요
  const peerLine = (net, med, avg) => {
    const max = Math.max(net, avg) * 1.15, at = (x) => Math.min(97, Math.max(3, Math.max(0, x) / max * 100));
    const tone = net >= med ? 'ok' : 'short', eok = (x) => `${(x / 10000).toFixed(1)}억`;
    return `<div class="rc-line" role="img" aria-label="우리 집 ${won(net)}, 가운데 ${won(med)}, 평균 ${won(avg)}">
      <span class="rc-line-me ${tone}" style="left:${at(net)}%"><b>우리 집 ${eok(net)}</b><i></i></span>
      <div class="rc-line-bar"></div>
      <span class="rc-line-tick" style="left:${at(med)}%"><i></i><b>가운데 ${eok(med)}</b></span>
      <span class="rc-line-tick" style="left:${at(avg)}%"><i></i><b>평균 ${eok(avg)}</b></span></div>
      <p class="rc-line-sum">가운데보다 <b class="${net >= med ? 'text-enough' : 'text-short'}">${won(Math.abs(net - med))} ${net >= med ? '많고' : '적고'}</b>, 평균보다 <b class="${net >= avg ? 'text-enough' : 'text-short'}">${won(Math.abs(net - avg))} ${net >= avg ? '많아요' : '적어요'}</b></p>`;
  };
  // 공유 화면: 순자산 금액은 링크에 담지 않고 구간(0 가운데 아래 · 1 가운데~평균 · 2 평균 위)만 보여줘요
  const peerZone = (net, med, avg) => (net < med ? 0 : net < avg ? 1 : 2);
  const PEER_ZONE = ['가운데 아래', '가운데~평균', '평균 위'];
  // 결과 화면과 같은 줄에 점 대신 구간을 칠해요. 눈금은 금액과 상관없이 늘 같아요
  const peerLineZone = (zone, med, avg) => {
    const max = avg * 1.35, at = (x) => x / max * 100, edges = [0, at(med), at(avg), 100];
    const lo = edges[zone], hi = edges[zone + 1], tone = zone ? 'ok' : 'short', eok = (x) => `${(x / 10000).toFixed(1)}억`;
    const more = (over, yes, no) => `<b class="${over ? 'text-enough' : 'text-short'}">${over ? yes : no}</b>`;
    return `<div class="rc-line" role="img" aria-label="우리 집 ${PEER_ZONE[zone]}, 가운데 ${won(med)}, 평균 ${won(avg)}">
      <span class="rc-line-me ${tone}" style="left:${(lo + hi) / 2}%"><b>우리 집</b></span>
      <div class="rc-line-bar"></div><div class="rc-line-seg ${tone}" style="left:${lo}%;width:${hi - lo}%"></div>
      <span class="rc-line-tick" style="left:${at(med)}%"><i></i><b>가운데 ${eok(med)}</b></span>
      <span class="rc-line-tick" style="left:${at(avg)}%"><i></i><b>평균 ${eok(avg)}</b></span></div>
      <p class="rc-line-sum">가운데보다 ${more(zone > 0, '많고', '적고')}, 평균보다 ${more(zone > 1, '많아요', '적어요')}</p>`;
  };
  // 결과 화면과 공유 화면이 같이 쓰는 글
  const peerMedianNote = (an) => UI.note(`가운데(중앙값)는 ${an} 가구를 한 줄로 세웠을 때 한가운데 집이에요. 평균은 재산이 아주 많은 집 때문에 높게 나와서, 내 위치는 가운데와 비교하는 게 더 정확해요.`);
  const PEER_NOTES = () => UI.note('혼자 산다면: 또래 숫자에는 2인 이상 가구가 함께 들어 있어서 실제보다 뒤로 나올 수 있어요. 나이를 가리지 않은 1인 가구 전체의 중앙값은 8,100만 원이에요(2인 가구는 2억 9,100만 원).')
    + UI.note('숫자 출처: 국가데이터처·한국은행·금융감독원, 2026년 가계금융복지조사 (2026년 3월 말 기준), 통계표 8·12');

  DEF.peer = {
    form: () => section('기본 정보', chips('pa', '가구주 나이', PEER_AGE.map((a) => a[0]), 2)
      + field('pnet', '우리 집 순자산 <small>가구 합계</small>', { value: 30000, hint: '통계가 가구(한 집) 기준이에요. 함께 사는 배우자 등 가족의 자산과 빚을 모두 합쳐서 넣어요.' })
      + `<div><button type="button" class="rc-link" data-netopen aria-expanded="false" aria-controls="netbox">순자산을 모르겠어요 · 항목별로 계산하기</button>
        <div class="rc-netbox" id="netbox" hidden><p class="rc-group">자산</p>${NET_ITEMS.map(([i, l]) => field(i, l)).join('')}
        <p class="rc-group">부채 (빚)</p>${field('nb_debt', '대출 <small>주택담보·전세·신용대출 합계</small>')}
        <div class="rc-kv"><div><span>순자산</span><b id="nb_net">-</b></div><div><span>집을 뺀 순자산</span><b id="nb_nohome">-</b></div></div>
        <p class="rc-hint">항목을 넣으면 위 순자산 칸이 자동으로 채워져요. 집을 뺀 순자산은 은퇴 후 생활비로 쓸 수 있는 돈에 가까워요.</p></div></div>`),
    calc(v) {
      const net = v.num('pnet');
      if (!Number.isFinite(net)) return { html: '<p class="rc-k">순자산을 넣어 주세요.</p>' };
      const ai = v.chip('pa'), [an, avg, med] = PEER_AGE[ai];
      // 모두 발표된 숫자(중앙값·평균)와 넣은 금액만 써요. 순위 추정은 하지 않아요.
      const zone = peerZone(net, med, avg);
      const cuts = PEER_NAT.map((x) => x[1]); // 전체 가구 경계값(원문 그대로): 위에서 10%, 20% … 90% 지점
      const rows = []; let myTier = '';
      for (let r = 0; r <= 9; r++) {
        const lo = r < 9 ? cuts[r] : -Infinity, hi = r ? cuts[r - 1] : Infinity, me = net >= lo && net < hi;
        const name = r === 0 ? '상위 10%' : r === 9 ? '하위 10%' : `상위 ${r * 10}~${r * 10 + 10}%`;
        if (me) myTier = name;
        rows.push(`<div class="rc-tier${me ? ' me' : ''}"><span>${name}</span><span class="num">${r < 9 ? won(lo) + ' 이상' : won(cuts[8]) + ' 미만'}</span><b>${me ? '우리 집' : ''}</b></div>`);
      }
      return {
        result: ['below_median', 'median_to_mean', 'above_mean'][zone],
        html: `${UI.title(zone ? `또래 가운데보다 ${won(net - med)} 많아요 😊` : `또래 가운데까지 ${won(med - net)} 남았어요 🙂`)}
          ${UI.boxes(UI.main(`${an} 또래와<br>비교하면`, won(net), '우리 집 순자산', peerLine(net, med, avg)))}
          ${peerMedianNote(an)}
          ${UI.note(`전체 가구(모든 나이)로 보면 우리 집은 <b class="${net >= cuts[4] ? 'text-enough' : 'text-short'}">${myTier}</b> 구간이에요.`)}
          <details class="rc-more"><summary>전체 가구에서 상위 10%는 얼마부터일까?</summary><div class="rc-tiers${net >= cuts[4] ? '' : ' is-short'}">${rows.join('')}</div>
          <p class="rc-src mt-2 text-muted-foreground">모든 나이를 합친 전체 가구 기준이에요. 정부가 발표한 순자산 분위 경계값 그대로예요(통계표 12).</p></details>
          ${PEER_NOTES()}
          ${next('retire', '이 자산으로 몇 살에 은퇴할 수 있을까')}
          ${shareRow('', null, JSON.stringify({ kind: 'peer', tag: '또래 자산 비교', title: zone ? `또래 가운데보다 ${won(net - med)} 많아요` : `또래 가운데까지 ${won(med - net)} 남았어요`, an, net, med, avg, tier: myTier, natMed: cuts[4], file: `remate-${an}-또래비교`}))}`,
      };
    },
    // 공유 링크에는 나이대와 구간만 담아요 (순자산·항목별 금액은 담지 않아요)
    shareQuery: (v) => { const ai = v.chip('pa'), [, avg, med] = PEER_AGE[ai]; return { pa: ai, pz: peerZone(v.num('pnet'), med, avg) }; },
    // 공유받은 화면. 나이대·구간이 올바르지 않으면 null → 그냥 계산기를 보여줘요
    sharedView(params) {
      const pa = params.get('pa'), pz = params.get('pz');
      if (!/^[0-4]$/.test(pa) || !/^[0-2]$/.test(pz)) return null;
      const zone = Number(pz), [an, avg, med] = PEER_AGE[Number(pa)];
      return `${UI.title(['또래 가운데보다 아래예요 🙂', '또래 가운데보다 위예요 😊', '또래 평균보다 위예요 😊'][zone])}
          ${UI.boxes(UI.main(`${an} 또래와<br>비교하면`, PEER_ZONE[zone], '우리 집 순자산', peerLineZone(zone, med, avg)))}
          ${peerMedianNote(an)}
          ${PEER_NOTES()}`;
    },
    // 예전 공유 링크(?pnet=금액&s=1)를 열면 애널리틱스가 주소를 읽기 전에 금액을 지우고 구간으로 바꿔요. 페이지 맨 위에 들어가요
    head: () => `<script>/* 공유 링크 주소에서 순자산 금액 지우기 */(function(){try{var p=new URLSearchParams(location.search);if(p.get('s')!=='1')return;var A=${JSON.stringify(PEER_AGE.map(([, avg, med]) => [med, avg]))},n=p.get('pnet'),a=A[p.get('pa')],hit=false;Array.from(p.keys()).forEach(function(k){if(k==='pnet'||k.indexOf('nb_')===0){p.delete(k);hit=true;}});if(!hit)return;if(!p.has('pz')&&a&&n!==null&&n.trim()!==''&&isFinite(Number(n))){n=Math.max(0,Number(n));p.set('pz',n<a[0]?0:n<a[1]?1:2);}history.replaceState(null,'',location.pathname+'?'+p+location.hash);}catch(e){}})();</script>`,
    how: `<p>우리 집 순자산(자산 − 부채, 집 포함)을 2026년 가계금융복지조사의 나이대별 중앙값·평균과 비교해요. 중앙값과 평균은 발표된 숫자 그대로예요.</p>
      <p>아래 "전체 가구에서 상위 10%는 얼마부터일까?"는 모든 나이를 합친 전체 가구의 분위 경계값이에요. 나이대별 순위표는 발표되지 않아서 나이대 안의 순위는 보여주지 않아요. 통계가 가구 기준이라 혼자 사는 분은 실제보다 뒤로 나올 수 있어요. 60세 이상에는 70대 이후 가구도 함께 들어가요.</p>`,
    sources: '국가데이터처·한국은행·금융감독원 「2026년 가계금융복지조사 결과」 보도자료 (2026.12.3 발표, 2026년 3월 말 기준) — 나이대별 평균·중앙값: 통계표 8 순자산의 분포 (61쪽), 전체 가구 분위 경계값: 통계표 12 (66쪽)',
    sourceUrl: 'https://mods.go.kr/board.es?mid=a10301010000&bid=215&act=view&list_no=448199',
    guide: [['net-worth-by-age', '순자산 구하는 법'], ['net-worth-40s', '40대 순자산 참고'], ['net-worth-30s', '30대 순자산 참고']],
    related: ['net-worth-by-age', 'retire-with-1-billion'],
  };

  // ===== 2. 목표 금액 모으기 =====
  const GOAL_RATE = [0, 2, 4, 6], GOAL_YEARS = [3, 5, 10];
  const ST = { goalYears: 5 }; // 결과 아래 "○년 안에 모으려면?"에서 고른 기간
  const durText = (m) => { const y = Math.floor(m / 12), mo = m % 12; return `${y ? y + '년 ' : ''}${mo ? mo + '개월' : ''}`.trim(); };
  DEF.goal = {
    form: () => section('목표', field('gt', '목표 금액', { value: 10000, quick: [[10000, '1억'], [30000, '3억'], [50000, '5억'], [100000, '10억']] }))
      + section('지금 상황', field('gn', '지금 모은 돈 <small>집은 빼고</small>', { value: 2000, hint: '예금, 적금, 투자, 연금계좌를 합쳐요.' })
        + field('gs', '매달 저축', { value: 100 })
        + chips('gy', '예상 연 수익률', ['0% (저축만)', '연 2%', '연 4%', '연 6%'], 1)
        + '<p class="rc-hint">예금·적금 이자에는 세금 15.4%가 붙어요. 세금을 뺀 수익률로 고르면 더 정확해요. 예: 이자 연 2.4%라면 세후 약 2%</p>'),
    calc(v) {
      const T = v.num('gt'), N = v.num('gn') || 0, S = v.num('gs') || 0, D = ST.goalYears;
      if (!(T > 0)) return { html: '<p class="rc-k">목표 금액을 넣어 주세요.</p>' };
      const r = GOAL_RATE[v.chip('gy')] / 100, rm = (1 + r) ** (1 / 12) - 1;
      const months = (s) => { if (N >= T) return 0; let w = N; for (let k = 1; k <= 1200; k++) { w = w * (1 + rm) + s; if (w >= T) return k; } return Infinity; };
      const m = months(S), done = m === 0, never = m === Infinity;
      const put = N + S * (never ? 0 : m), grown = never || done ? 0 : Math.max(0, T - put);
      const dur = done ? '이미 모았어요' : never ? '100년 넘게 걸려요' : durText(m);
      const now = new Date(), at = new Date(now.getFullYear(), now.getMonth() + m, 1);
      const when = `${at.getFullYear()}년 ${at.getMonth() + 1}월쯤`;
      const nm = D * 12, need = rm ? (T - N * (1 + rm) ** nm) * rm / ((1 + rm) ** nm - 1) : (T - N) / nm;
      const m2 = months(S + 10), pct = Math.min(100, N / T * 100);
      const img = done || never ? '' : JSON.stringify({ kind: 'result', tag: '목표 금액 모으기', title: `${when} 모여요`,
        main: { label: [won(T), '모으기까지'], value: dur, sub: when, bar: { pct, left: `지금 ${Math.floor(pct)}% 모았어요`, right: won(T) } },
        softs: [{ label: ['내가', '넣은 돈'], value: won(put) }, { label: ['수익으로', '불어난 돈'], value: won(grown) }],
        lines: [`매달 ${won(S)} 저축 · 연 ${GOAL_RATE[v.chip('gy')]}% 수익률 기준 (세금·물가 제외)`],
        cta: '나는 얼마나 걸릴까?', file: `remate-${won(T)}-모으기` });
      return {
        result: done ? 'done' : never ? 'never' : m <= 60 ? 'within5y' : m <= 120 ? '5to10y' : 'over10y',
        html: `${UI.title(done ? '이미 모았어요 😊' : never ? '지금 계획으로는 어려워요 🙂' : `${when} 모여요 ${m <= 120 ? '😊' : '🙂'}`)}
          ${UI.boxes(UI.main(`${won(T)}<br>모으기까지`, dur, done ? '목표를 넘었어요' : never ? '저축이나 수익률을 바꿔 보세요' : when,
              `<div class="mt-4"><div class="rc-bar"><i style="width:${Math.max(2, pct)}%"></i></div><div class="rc-axis"><span>지금 ${Math.floor(pct)}% 모았어요</span><span>${won(T)}</span></div></div>`),
            done || never ? '' : UI.soft('enough', '내가<br>넣은 돈', won(put)),
            done || never ? '' : UI.soft('enough', '수익으로<br>불어난 돈', won(grown)))}
          ${done ? '' : `${UI.lead('기간을 정해서 모은다면', UI.chips('data-goal-years', GOAL_YEARS, D, '년'))}
          ${UI.list([UI.row(`🎯 ${D}년 안에 모으려면`, '매달 모아야 할 돈', won(Math.max(0, need)), `지금 ${won(S)}`,
              need <= S ? '지금 저축으로 충분해요' : `<b class="text-info">${won(need - S)}</b> 더 모아야 해요`),
            !never && m2 < m ? UI.row('⏳ 매달 10만 원 더 모으면', '모이는 날이 앞당겨져요', `${m - m2}개월`, '', '더 빨라져요') : ''])}`}
          ${next('monthly', '모은 돈으로 매달 얼마 받을 수 있을까')}${shareRow('', done || never ? null : { share: `${Math.round(T)}-${m}` }, img)}`,
      };
    },
    how: `<p>지금 모은 돈과 매달 저축이 수익률만큼 불어난다고 보고, 목표 금액에 닿는 달을 찾아요. 수익률은 해마다 같다고 보고 매달 복리로 계산해요.</p><p>세금과 물가는 빼고 계산해요. 예금·적금이라면 이자에서 세금 15.4%를 뺀 수익률을 고르면 더 정확해요. 실제 수익률은 해마다 달라요.</p>`,
    sources: '리메이트 계산 (복리 계산식) · 이자소득 원천징수 15.4% (소득세 14% + 지방소득세 1.4%)',
    guide: [['monthly-saving-retire-age', '매달 저축 참고'], ['pension-savings-irp-how-much', '연금계좌 저축 참고'], ['when-to-start-retirement-planning', '시작 시기 참고']],
    related: ['monthly-saving-retire-age', 'when-to-start-retirement-planning'],
  };

  // ===== 4. 월 얼마 만들기 =====
  const MON_RATE = [2, 3, 4, 5, 6], MON_YEARS = [20, 30];
  ST.monYears = 30; // 결과 아래 "원금도 꺼내 쓰면?"에서 고른 기간
  // 필요한 원금: 원금은 두고 이자·배당으로만 받을 때
  const monPrincipal = (m, r, tax) => m * 12 / (r / 100 * (tax ? 0.846 : 1));
  DEF.monthly = {
    form: () => section('받고 싶은 돈', field('mm', '매달 받고 싶은 돈', { value: 100, quick: [[50, '50만'], [100, '100만'], [200, '200만'], [300, '300만']] })
        + chips('my', '예상 연 수익률 <small>이자·배당</small>', MON_RATE.map((r) => `연 ${r}%`), 2)
        + chips('mt', '세금', ['세전', '세후 (15.4% 뺀 돈)'], 1))
      + section('지금 상황', field('mn', '이 용도로 지금 모아 둔 돈', { value: 5000 })),
    calc(v) {
      const m = v.num('mm'), now = v.num('mn') || 0, ri = v.chip('my'), r = MON_RATE[ri], tax = v.chip('mt') === 1;
      if (!(m > 0)) return { html: '<p class="rc-k">매달 받고 싶은 돈을 넣어 주세요.</p>' };
      const net = r / 100 * (tax ? 0.846 : 1), P = monPrincipal(m, r, tax), pct = Math.min(100, now / P * 100), ok = now >= P;
      const yearly = P * r / 100;
      // 원금도 Y년 동안 나눠 쓰면 필요한 돈 (같은 수익률로 불리면서 매달 m씩 꺼냄)
      const Y = ST.monYears, mi = (1 + net) ** (1 / 12) - 1, N = Y * 12, PY = mi ? m * (1 - (1 + mi) ** -N) / mi : m * N;
      const cond = `${tax ? '세후' : '세전'} · 연 ${r}%`;
      return {
        result: ok ? 'enough' : 'short',
        html: `${UI.title(ok ? '지금 모은 돈으로 충분해요 😊' : '조금 더 모아야 해요 🙂')}
          ${UI.boxes(UI.main(`매달 ${won(m)} 받으려면<br>(${cond})`, won(P), '원금은 그대로 두고 이자·배당으로만',
              `<div class="mt-4"><div class="rc-bar"><i style="width:${Math.max(2, pct)}%"></i></div><div class="rc-axis"><span>지금 ${Math.floor(pct)}% 찼어요</span><span>${won(P)}</span></div></div>`),
            UI.soft('enough', '지금 모아 둔 돈으로<br>받을 수 있는 돈', `매달 ${won(now * net / 12)}`),
            UI.soft(ok ? 'enough' : 'short', ok ? '남는<br>돈' : '더 모을<br>돈', won(Math.abs(P - now))))}
          ${UI.lead('원금도 꺼내 쓰면?', UI.chips('data-mon-years', MON_YEARS, Y, '년'))}
          ${UI.list([UI.row(`📅 ${Y}년 동안 원금까지 나눠 쓰면`, `${Y}년 뒤에는 남는 돈이 없어요`, won(PY), `이자로만 ${won(P)}`, `<b class="text-enough">${won(P - PY)}</b> 적어도 돼요`)])}
          ${UI.note(`매달 ${won(m)}은 지금 돈의 가치예요. 물가가 오르면 같은 돈으로 살 수 있는 게 줄어들어요.`)}
          ${yearly > 2000 ? UI.note('이자·배당이 1년에 2,000만 원을 넘으면 금융소득 종합과세 대상이 돼서 세금이 더 나올 수 있어요. 1,000만 원을 넘으면 건강보험 피부양자 소득에도 들어가요.')
            : yearly > 1000 ? UI.note('이자·배당이 1년에 1,000만 원을 넘으면 건강보험 피부양자 소득에 들어가요. <a class="rc-link" href="/calculator/nhis/">피부양자 조건 확인하기</a>') : ''}
          ${ok ? next('retire', '이 돈으로 은퇴 생활비가 충분할까') : next('goal', '이 원금, 언제 모을 수 있을까', { gt: Math.round(P), gn: Math.round(now) })}
          ${shareRow('', null, JSON.stringify({ kind: 'result', tag: '월 얼마 만들기', title: ok ? '지금 모은 돈으로 충분해요' : '조금 더 모아야 해요',
            main: { label: [`매달 ${won(m)} 받으려면`, `(${cond})`], value: won(P), sub: '원금은 그대로 두고 이자·배당으로만', bar: { pct, left: `지금 ${Math.floor(pct)}% 찼어요`, right: won(P) } },
            softs: [{ label: ['지금 모아 둔 돈으로', '받을 수 있는 돈'], value: `매달 ${won(now * net / 12)}` }, { tone: ok ? 'enough' : 'short', label: ok ? ['남는', '돈'] : ['더 모을', '돈'], value: won(Math.abs(P - now)) }],
            lines: [`${Y}년 동안 원금까지 나눠 쓰면 ${won(PY)}이면 돼요`], cta: '나는 얼마가 필요할까?', file: `remate-매달${won(m)}-원금` }))}`,
      };
    },
    how: `<p>(매달 받고 싶은 돈 × 12) ÷ 연 수익률로 필요한 원금을 구해요. 원금은 쓰지 않고 이자·배당으로만 산다고 봐요.</p>
      <p>"원금도 꺼내 쓰면?"은 같은 수익률로 불리면서 매달 같은 돈을 꺼내, 고른 기간이 끝날 때 0원이 되는 원금이에요.</p>
      <p>세후는 이자·배당에 붙는 세금 15.4%를 뺀 금액이에요. 물가가 오르면 같은 돈의 가치가 줄어드는 점은 넣지 않았어요. 이자·배당이 1년에 1,000만 원 이하면 건강보험료 소득에 넣지 않아요(국민건강보험법 시행규칙 제44조).</p>`,
    sources: '리메이트 계산 · 이자·배당소득 원천징수 15.4% (소득세 14% + 지방소득세 1.4%) · 국민건강보험법 시행규칙 제44조 제1항',
    guide: [['retirement-living-cost', '받고 싶은 돈 참고'], ['retire-with-1-billion', '원금별 생활비 참고'], ['early-retirement-how-much', '4% 규칙 참고']],
    related: ['retire-with-1-billion', 'pension-amount-average'],
  };

  // ===== 6. 퇴직금 받는 방법 =====
  const SEV_YEARS = [5, 10, 15, 20, 25];
  // 퇴직소득세 (만원): 국세청 「퇴직소득세 계산방법」 현행 규정 방식, 지방소득세 10% 포함
  function severanceTax(pay, yrs) {
    if (!(pay > 0) || !(yrs >= 1)) return 0;
    const n = Math.ceil(yrs);
    const yd = n <= 5 ? 100 * n : n <= 10 ? 500 + 200 * (n - 5) : n <= 20 ? 1500 + 250 * (n - 10) : 4000 + 300 * (n - 20); // 근속연수공제
    const conv = Math.max(0, pay - yd) * 12 / n; // 환산급여
    const cd = conv <= 800 ? conv : conv <= 7000 ? 800 + (conv - 800) * 0.6 : conv <= 10000 ? 4520 + (conv - 7000) * 0.55
      : conv <= 30000 ? 6170 + (conv - 10000) * 0.45 : 15170 + (conv - 30000) * 0.35; // 환산급여공제
    const base = Math.max(0, conv - cd); // 과세표준
    const BR = [[1400, 0.06, 0], [5000, 0.15, 126], [8800, 0.24, 576], [15000, 0.35, 1544], [30000, 0.38, 1994], [50000, 0.40, 2594], [100000, 0.42, 3594], [Infinity, 0.45, 6594]];
    const [, rt, dd] = BR.find(([lim]) => base <= lim);
    const tax = Math.max(0, base * rt - dd) / 12 * n; // 산출세액
    return tax * 1.1; // 지방소득세 10% 포함
  }
  // 연금으로 Y년 나눠 받을 때 내는 퇴직소득세 (세금 tx 기준). old: 2013년 3월 1일 전 가입 → 연금수령연차 6년차부터
  function severancePaid(tx, Y, old) {
    let paid = 0, bal = 1, over = 0;
    for (let k = 1; k <= Y; k++) {
      const yr = old ? k + 5 : k, w = 1 / Y, lim = yr >= 11 ? Infinity : bal / (11 - yr) * 1.2, inL = Math.min(w, lim);
      paid += tx * (inL * (k <= 10 ? 0.7 : k <= 20 ? 0.6 : 0.5) + (w - inL)); // 감면율은 실제 수령연차(k)로
      over += w - inL; bal -= w;
    }
    return { paid, over };
  }
  DEF.severance = {
    form: () => section('퇴직금', field('sv', '퇴직금', { value: 20000 })
        + field('syr', '근속연수', { unit: '년', value: 20, hint: '1년이 안 되는 기간은 1년으로 올려서 넣어요.' })
        + field('st', '한 번에 받을 때 퇴직소득세 <small>비워 두면 자동 계산</small>', { hint: '퇴직금과 근속연수로 자동 계산한 금액이 회색으로 보여요. 회사 인사팀이나 홈택스에서 확인한 정확한 금액이 있으면 직접 넣어요.' }))
      + section('나눠 받기', chips('sy', 'IRP에서 연금으로 나눠 받는 기간', SEV_YEARS.map((y) => `${y}년`), 1)
        + chips('sold', '퇴직연금(IRP 등) 처음 가입', ['2013년 3월 이후', '2013년 3월 1일 전'], 0)),
    calc(v) {
      const sv = v.num('sv') || 0, yrs = v.num('syr'), own = v.num('st'), Y = SEV_YEARS[v.chip('sy')], old = v.chip('sold') === 1;
      const auto = !Number.isFinite(own), tx = auto ? severanceTax(sv, yrs) : own;
      if (auto && !(sv > 0 && yrs >= 1)) return { html: '<p class="rc-k">퇴직금과 근속연수를 넣어 주세요.</p>' };
      const { paid, over } = severancePaid(tx, Y, old), save = tx - paid, pctSave = tx ? Math.round(save / tx * 100) : 0;
      const row = (n, x, me) => `<div class="rc-row${me ? ' me' : ''}"><span>${n}</span><div class="rc-track"><div class="rc-fill" style="width:${Math.max(2, tx ? x / tx * 100 : 0)}%"></div></div><span class="num">${won(x)}</span></div>`;
      return {
        result: `${Y}y`,
        html: `${UI.title(`연금으로 받으면 세금이 ${pctSave}% 줄어요 😊`)}
          ${UI.boxes(UI.main(`${Y}년 동안<br>연금으로 받으면`, won(paid), `세금 ${pctSave}% 줄어요`),
            UI.soft('short', '한 번에<br>받으면', won(tx), auto ? `근속 ${Math.ceil(yrs)}년 계산값` : '넣어 주신 금액'),
            UI.soft('enough', '덜 내는<br>세금', won(save)))}
          ${UI.lead('나눠 받을 때 알아둘 것')}
          ${UI.list([sv > 0 ? UI.row('💰 1년에 받는 연금', `퇴직금 ${won(sv)}을 ${Y}년에 나눠서 (수익 없을 때)`, won(sv / Y), '1년에', '') : '',
            sv > 0 ? UI.row('📏 1년에 세금이 줄어드는 한도', `연금으로 꺼낼 때 이 금액까지만 세금을 깎아줘요 (첫해 기준, 잔액의 ${old ? 24 : 12}%)`, won(sv * (old ? 0.24 : 0.12)), '첫해',
              over > 1e-9 ? `1년에 받는 돈이 한도보다 많아서, 퇴직금 중 <b class="text-short">${Math.round(over * 100)}%</b>는 세금이 안 줄어요. 10년 이상 나눠 받으면 한도 안에 들어와요`
                : '1년에 받는 돈이 한도 안이라, 받는 돈 전부 세금이 줄어요') : ''])}
          ${UI.note(`${auto ? `한 번에 받을 때 퇴직소득세 ${won(tx)}은 근속연수 ${Math.ceil(yrs)}년으로 계산한 값이에요(지방소득세 포함). ` : ''}${Y < 10 && !old ? '10년보다 짧게 나눠 받으면 한 해 한도를 넘는 돈이 생겨서 감면이 줄어요. ' : ''}${Y > 20 ? '21년차부터 받는 돈은 50% 감면이에요(2026년 1월부터). ' : ''}연금은 만 55세부터 받을 수 있어요.`)}
          ${next('nhis', '퇴직 후 건보료는 어떻게 될까')}
          ${shareRow('', null, JSON.stringify({ kind: 'result', tag: '퇴직금 받는 방법', title: `연금으로 받으면 세금이 ${pctSave}% 줄어요`,
            main: { label: [`${Y}년 동안`, '연금으로 받으면'], value: won(paid), sub: `세금 ${pctSave}% 줄어요` },
            softs: [{ tone: 'short', label: ['한 번에', '받으면'], value: won(tx) }, { label: ['덜 내는', '세금'], value: won(save) }],
            lines: [`퇴직금 ${won(sv)}${auto ? ` · 근속 ${Math.ceil(yrs)}년` : ''} · 지방소득세 포함`, '국세청 퇴직소득·연금소득 안내 (2026년 기준)'], cta: '내 퇴직금은 얼마나 줄까?', file: `remate-퇴직금-${Y}년연금` }))}`,
      };
    },
    // 퇴직소득세 칸이 비어 있으면, 자동 계산한 세금을 칸 안(회색)과 아래 줄에 보여줘요
    after(v, $) {
      const el = $('st'), rd = document.querySelector('.rc-read[data-for="st"]');
      if (el.value !== '') { el.placeholder = ''; return; }
      const tx = severanceTax(v.num('sv') || 0, v.num('syr'));
      el.placeholder = tx > 0 ? String(Math.round(tx)) : '';
      if (rd) rd.textContent = tx > 0 ? `자동 계산 ${won(tx)} (지방소득세 포함)` : '';
    },
    how: `<p>한 번에 받을 때 퇴직소득세는 국세청 계산 순서대로 구해요: 근속연수공제 → 환산급여((퇴직금 − 근속연수공제) × 12 ÷ 근속연수) → 환산급여공제 → 세율 적용 → ÷ 12 × 근속연수. 여기에 지방소득세 10%를 더해요. 비과세 퇴직금은 없다고 봐요.</p>
      <p>퇴직금을 IRP로 옮겨 연금으로 받으면 이 세금을 줄여줘요. 연금을 받은 해가 10년차까지는 30%, 11~20년차는 40%, 21년차부터는 50%(2026년 1월부터) 줄어요.</p>
      <p>다만 한 해에 꺼낼 수 있는 한도(잔액 ÷ (11 − 연금수령연차) × 120%, 첫해는 잔액의 12%)를 넘은 돈은 연금으로 보지 않아서 줄여주지 않아요. 연금수령연차 11년차부터는 한도가 없어요. 2013년 3월 1일 전에 가입한 퇴직연금이라면 연금수령연차를 6년차부터 세요.</p>
      <p>수익은 없다고 보고, 해마다 같은 금액을 꺼낸다고 계산해요.</p>`,
    sources: '국세청 「퇴직소득세 계산방법」 (근속연수공제·환산급여공제·기본세율), 국세청 「연금소득」 안내 — 이연퇴직소득 연금수령 원천징수세율 70%·60%·50% (50%는 2026.1.1 이후 연금수령분부터), 소득세법 시행령 제40조의2 (연금수령한도)',
    sourceUrl: 'https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6444&cntntsId=7880',
    guide: [['severance-pay-tax', '퇴직소득세 감면 참고'], ['voluntary-retirement-package', '희망퇴직 위로금 참고'], ['pension-savings-irp-how-much', 'IRP 참고']],
    related: ['severance-pay-tax', 'voluntary-retirement-package'],
  };

  // ===== 7. 건보료 피부양자 =====
  const NHIS_REL = ['배우자', '자녀', '형제자매', '없어요'];
  const NHIS_PIBU = 'https://www.nhis.or.kr/nhis/minwon/retrievePibuChwidukPsblYn.do'; // 공단 모의계산: 피부양자 취득 가능 여부 조회
  const NHIS_LOCAL = 'https://www.nhis.or.kr/nhis/minwon/retrieveLocalCalcView.do'; // 공단 모의계산: 지역보험료
  DEF.nhis = {
    form: () => section('소득', field('ni', '퇴직 후 1년 소득 <small>국민연금 등 공적연금, 근로·기타 소득</small>', { value: 1500, hint: 'IRP·연금저축에서 받는 돈은 넣지 않아요. 사업자등록 없이 번 사업소득(500만 원 이하)이 있으면 여기에 더해요.' })
        + field('nb', '1년 이자·배당', { value: 300, hint: '1,000만 원 이하면 소득에 넣지 않고, 넘으면 전부 넣어요.' })
        + chips('nbiz', '사업·임대 소득', ['없어요', '사업자등록 없이 연 500만 원 이하', '사업자등록 있음 · 500만 원 초과 · 주택임대소득'], 0)
        + field('nsp', '배우자 1년 소득 <small>결혼했다면 · 안 넣어도 돼요</small>', { hint: '결혼했다면 배우자도 소득 조건(2,000만 원 이하)을 맞춰야 해요. 배우자 밑으로 들어간다면 넣지 않아요.' }))
      + section('재산과 가족', field('np', '재산세 과세표준', { value: 40000, hint: '재산세 고지서의 과세표준 합계예요. 집값(시세)보다 훨씬 낮아요.' })
        + chips('nf', '누구의 직장 건강보험 밑으로 들어가나요?', NHIS_REL, 1)),
    calc(v) {
      const fin = v.num('nb') || 0, inc = (v.num('ni') || 0) + (fin > 1000 ? fin : 0), pr = v.num('np') || 0, sp = v.num('nsp');
      const rel = v.chip('nf'), fam = rel !== 3, sib = rel === 2, biz = v.chip('nbiz') === 2;
      const c1 = inc <= 2000, c2 = sib ? pr <= 18000 : pr <= 54000 || (pr <= 90000 && inc <= 1000), c3 = !biz;
      const spCheck = rel !== 0 && Number.isFinite(sp), c4 = !spCheck || sp <= 2000;
      const ok = fam && c1 && c2 && c3 && c4;
      const checks = [c1, c2, c3, ...(spCheck ? [c4] : []), fam], pass = checks.filter(Boolean).length;
      const chk = (t, good, sub, tip) => UI.row(`${good ? '✅' : '⚠️'} ${t}`, sub, `<span class="${good ? 'text-enough' : 'text-short'}">${good ? '충족' : '넘음'}</span>`, '', tip);
      const room = 2000 - inc, verdict = !fam ? '해당 없어요' : ok ? '될 수 있어요' : '어려워요';
      return {
        result: !fam ? 'no_family' : ok ? 'ok' : 'no',
        html: `${UI.title(!fam ? '지역가입자가 돼요 🙂' : ok ? '피부양자가 될 수 있어요 😊' : '피부양자는 어려워요 🙂')}
          ${UI.boxes(UI.main(fam ? `${NHIS_REL[rel]}의 직장 건강보험에<br>피부양자 조건` : '가족 건강보험에<br>피부양자 조건', `${pass} / ${checks.length}`, !fam ? '직장 가입 가족이 없어요' : '충족한 조건'))}
          ${UI.lead('조건별로 보면')}
          ${UI.list([chk('1년 소득 2,000만 원 이하', c1, `판정 소득 ${won(inc)}`, room >= 0 ? `기준까지 ${won(room)} 남았어요 · 국민연금으로 치면 월 약 ${won(room / 12)}` : `기준보다 ${won(-room)} 많아요`),
            sib ? chk('재산 과표 1억 8천만 원 이하', c2, '형제자매 기준', '') : chk('재산 과표 5억 4천만 원 이하', c2, '9억 원 이하면 소득 1,000만 원 이하일 때', pr > 90000 ? '9억 원을 넘어요' : ''),
            chk('사업소득·주택임대소득 없음', c3, '사업자등록 없이 500만 원 이하는 괜찮아요', c3 ? '' : '사업자등록이 있거나, 500만 원을 넘거나, 주택 임대소득이 있으면 안 돼요'),
            spCheck ? chk('배우자 1년 소득 2,000만 원 이하', c4, `배우자 소득 ${won(sp)}`, '') : '',
            chk('직장 건강보험이 있는 가족', fam, fam ? NHIS_REL[rel] : '없어요', '')])}
          ${UI.note('2,000만 원은 국민연금 월 약 167만 원이에요.')}
          ${sib && fam ? UI.note('형제자매 밑으로 들어가려면 미혼이면서 65세 이상이거나 30세 미만이거나, 장애인 등이어야 해요.') : ''}
          ${UI.note(`${ok ? '소득이나 재산이 늘면 자격을 잃을 수 있어요. 국민연금을 받기 시작할 때 다시 확인해 보세요.'
            : '안 된다면 퇴직 후 최대 36개월 동안 직장 다닐 때 수준으로 보험료를 내는 임의계속가입과, 지역가입자 보험료를 비교해 보세요.'}
            <br><a class="rc-link" href="${NHIS_PIBU}" target="_blank" rel="noreferrer">공단에서 피부양자 가능 여부 조회</a>${ok ? '' : ` · <a class="rc-link" href="${NHIS_LOCAL}" target="_blank" rel="noreferrer">지역보험료 모의계산</a>`} · <a class="rc-link" href="/blog/health-insurance-after-retirement/">임의계속가입 알아보기</a>`)}
          ${next('monthly', '매달 들어오는 돈은 어떻게 만들까')}
          ${shareRow('', null, JSON.stringify({ kind: 'result', tag: '건보료 피부양자', title: !fam ? '지역가입자가 돼요' : ok ? '피부양자가 될 수 있어요' : '피부양자는 어려워요',
            main: { label: fam ? [`${NHIS_REL[rel]}의 직장 건강보험에`, '피부양자 조건'] : ['가족 건강보험에', '피부양자 조건'], value: `${pass} / ${checks.length}`, sub: !fam ? '직장 가입 가족이 없어요' : '충족한 조건' },
            lines: [[`1년 소득 2,000만 원 이하`, c1], [sib ? '재산 과표 1억 8천만 원 이하' : '재산 과표 5억 4천만 원 이하', c2], ['사업소득·주택임대소득 없음', c3], ...(spCheck ? [['배우자 1년 소득 2,000만 원 이하', c4]] : []), ['직장 건강보험이 있는 가족', fam]]
              .map(([t, g]) => ({ t: `${g ? '충족' : '넘음'}  ${t}`, c: g ? 'ok' : 'short' })),
            cta: '나는 피부양자가 될 수 있을까?', file: 'remate-건보료-피부양자' }))}`,
      };
    },
    how: `<p>가족이 직장 건강보험에 가입돼 있으면, 소득과 재산이 기준 이하일 때 그 가족의 피부양자가 돼서 보험료를 따로 내지 않아요. 기준을 넘으면 지역가입자가 돼요.</p>
      <p>소득은 1년 합계 2,000만 원 이하여야 해요. 국민연금 같은 공적연금, 근로·임대 소득이 들어가고, 이자·배당은 1,000만 원을 넘을 때만 전부 들어가요. 재산은 재산세 과세표준 5억 4천만 원 이하, 또는 9억 원 이하이면서 소득 1,000만 원 이하여야 해요.</p>
      <p>사업소득은 없어야 해요. 다만 사업자등록이 없고 1년 500만 원 이하면 없는 것으로 봐요. 주택 임대소득은 금액과 상관없이 있으면 안 돼요. 결혼했다면 부부 둘 다 소득 조건을 맞춰야 해요.</p><p>배우자, 부모, 자녀(사위·며느리 포함) 같은 부양 관계도 맞아야 해요. 형제자매 밑으로 들어가려면 재산 과표 1억 8천만 원 이하이고, 미혼이면서 65세 이상·30세 미만·장애인 등이어야 해요.</p><p>국민연금 월 약 167만 원은 1년 2,000만 원을 12로 나눈 값이에요(리메이트 계산). 정확한 판정은 국민건강보험공단(1577-1000)이나 공단 모의계산으로 확인해 주세요.</p>`,
    sources: '국민건강보험법 시행규칙 [별표 1의2] 피부양자 자격의 인정기준 중 소득 및 재산요건 (2025.4.23 개정), 국민건강보험공단 정책센터 안내',
    sourceUrl: 'https://www.nhis.or.kr/nhis/policy/wbhada07400m01.do',
    guide: [['health-insurance-after-retirement', '피부양자·임의계속가입 참고'], ['fire-health-insurance', '지역가입자 보험료 참고'], ['after-quitting-40s', '퇴사 후 체크리스트']],
    related: ['health-insurance-after-retirement', 'fire-health-insurance'],
  };

  /* ---------- 결과 이미지 (모든 계산기 공통) ----------
     인스타 세로(1080×1350) 한 장. spec: { tag, label, big, sub, dots(순위) | bar(%)+barText, src[], cta, file }
     금액을 숨기고 싶은 값은 spec에 넣지 않아요. */
  async function cardImage(sp) {
    const W = 1080, H = 1350, F = '"Pretendard Variable", Pretendard, sans-serif';
    const C = { bg: '#fbfaf6', ink: '#221d18', mute: '#7a7268', ok: '#3f7a52', soft: '#e6f0e4', up: '#cfdcca', line: '#e3ddd2', white: '#ffffff' };
    try { await Promise.all(['800 80px', '600 40px', '400 30px'].map((w) => document.fonts.load(`${w} ${F}`))); } catch (_) { /* 기본 글꼴로 그려요 */ }
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const text = (t, x, y, size, weight, color, align = 'center') => { g.font = `${weight} ${size}px ${F}`; g.fillStyle = color; g.textAlign = align; g.fillText(t, x, y); };
    const rr = (x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
    rr(0, 0, W, H, 0, C.bg);
    const logo = await new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = '/assets/logo.svg'; });
    if (logo) { const h = 44, w = logo.width / logo.height * h; g.drawImage(logo, 90, 96, w, h); } else text('ReMate', 90, 136, 44, 800, C.ink, 'left');
    if (!sp.kind) text(sp.tag, W - 90, 132, 30, 400, C.mute, 'right');
    if (sp.kind === 'result') { // 결과 화면과 같은 모양: 제목 → 회색 상자(+진행 막대) → 초록·황토 상자 → 한 줄 안내
      const ok = '#4b7d57', sh = '#b0692b', box = '#f1eee7', soft = { enough: ['#e3f0e2', ok], short: ['#fbeee0', sh] };
      text(`리메이트 ${sp.tag} 결과`, 90, 205, 28, 400, C.mute, 'left');
      text(sp.title, 90, 262, 50, 800, C.ink, 'left');
      let y = 300; const m = sp.main, mh = m.bar ? 300 : 200;
      rr(90, y, 900, mh, 36, box);
      m.label.forEach((t, i) => text(t, 140, y + 80 + i * 46, 32, 400, C.ink, 'left'));
      text(m.value, 940, y + 100, 72, 800, C.ink, 'right');
      if (m.sub) text(m.sub, 940, y + 148, 30, 600, C.ink, 'right');
      if (m.bar) { rr(140, y + 200, 800, 18, 9, '#ffffff'); rr(140, y + 200, Math.max(18, 800 * Math.min(100, m.bar.pct) / 100), 18, 9, ok);
        text(m.bar.left, 140, y + 258, 26, 400, C.mute, 'left'); text(m.bar.right, 940, y + 258, 26, 400, C.mute, 'right'); }
      y += mh + 24;
      (sp.softs || []).forEach((b) => { const [bg, fg] = soft[b.tone || 'enough'];
        rr(90, y, 900, 130, 32, bg); b.label.forEach((t, i) => text(t, 140, y + 56 + i * 40, 30, 400, fg, 'left'));
        text(b.value, 940, y + 80, 44, 700, C.ink, 'right'); y += 150; });
      (sp.lines || []).forEach((l, i) => typeof l === 'string' ? text(l, 90, y + 40 + i * 44, 30, 400, C.mute, 'left')
        : text(l.t, 90, y + 46 + i * 52, 32, 600, l.c === 'ok' ? ok : l.c === 'short' ? sh : C.ink, 'left'));
      text(sp.cta, W / 2, 1180, 52, 800, C.ink);
      text('retire-mates.com', W / 2, 1240, 34, 400, C.mute);
      const blob = await new Promise((ok2) => cv.toBlob(ok2, 'image/png'));
      return { blob, name: `${(sp.file || 'remate').replace(/\s/g, '')}.png` };
    }
    if (sp.kind === 'peer') { // 또래 자산 비교: 결과 화면과 같은 모양(제목·회색 상자·금액 줄·요약)
      const { an, net, med, avg, tier } = sp, ok = '#4b7d57', sh = '#b0692b', box = '#f1eee7', bar = '#dcd7cd';
      text(`리메이트 ${sp.tag} 결과`, 90, 205, 28, 400, C.mute, 'left'); // 공유 화면과 같은 작은 글
      text(sp.title, 90, 262, 50, 800, C.ink, 'left');
      rr(90, 300, 900, 560, 36, box);
      text(`${an} 또래와`, 140, 390, 34, 400, C.ink, 'left'); text('비교하면', 140, 440, 34, 400, C.ink, 'left');
      text(won(net), 940, 410, 80, 800, C.ink, 'right'); text('우리 집 순자산', 940, 460, 30, 600, C.ink, 'right');
      const max = Math.max(net, avg) * 1.15, x0 = 140, w = 800, y = 620, at = (x) => x0 + w * Math.min(0.97, Math.max(0.03, Math.max(0, x) / max));
      rr(x0, y - 8, w, 16, 8, bar);
      const eok = (x) => `${(x / 10000).toFixed(1)}억`, tone = net >= med ? ok : sh;
      [[med, '가운데'], [avg, '평균']].forEach(([x, t]) => { g.fillStyle = '#7a7268'; g.fillRect(at(x) - 2, y - 22, 4, 44); text(`${t} ${eok(x)}`, at(x), y + 66, 28, 400, '#7a7268'); });
      g.beginPath(); g.arc(at(net), y, 20, 0, Math.PI * 2); g.fillStyle = tone; g.fill();
      text(`우리 집 ${eok(net)}`, at(net), y - 50, 30, 700, tone);
      // 요약 문장: 색 있는 부분과 없는 부분을 이어 그리기
      const parts = [['가운데보다 ', C.ink, 400], [`${won(Math.abs(net - med))} ${net >= med ? '많고' : '적고'}`, net >= med ? ok : sh, 700], [', 평균보다 ', C.ink, 400], [`${won(Math.abs(net - avg))} ${net >= avg ? '많아요' : '적어요'}`, net >= avg ? ok : sh, 700]];
      let x = 140; parts.forEach(([t, c, wgt]) => { g.font = `${wgt} 30px ${F}`; g.fillStyle = c; g.textAlign = 'left'; g.fillText(t, x, 800); x += g.measureText(t).width; });
      text('전체 가구(모든 나이)로 보면', 90, 940, 30, 400, C.mute, 'left');
      g.font = `400 30px ${F}`; const pre = g.measureText('전체 가구(모든 나이)로 보면 ').width;
      text(`${tier} 구간`, 90 + pre, 940, 30, 700, net >= sp.natMed ? ok : sh, 'left');
      text('2026년 가계금융복지조사 기준 · 국가데이터처·한국은행·금융감독원', 90, 990, 24, 400, C.mute, 'left');
      text('우리 집은 어디쯤일까?', W / 2, 1150, 52, 800, C.ink);
      text('retire-mates.com', W / 2, 1215, 34, 400, C.mute);
      const blob = await new Promise((ok2) => cv.toBlob(ok2, 'image/png'));
      return { blob, name: `${(sp.file || 'remate').replace(/\s/g, '')}.png` };
    }
    rr(90, 200, 900, 790, 40, C.soft);
    text(sp.label, W / 2, 320, 40, 400, C.mute);
    text(sp.big, W / 2, 430, 84, 800, C.ink);
    const tone = sp.short ? '#b0692b' : C.ok; // 또래 가운데보다 적으면 황토
    text(sp.sub, W / 2, 500, 44, 600, tone);
    if (sp.dots) {
      const rank = sp.dots, cols = 20, cell = 39, x0 = (W - cols * cell) / 2, y0 = 590;
      const house = (x, y, w, fill, stroke) => { const h = w; g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w, y + h * 0.4); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.lineTo(x, y + h * 0.4); g.closePath(); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } };
      for (let i = 0; i < 100; i++) {
        const cx = x0 + (i % cols) * cell, cy = y0 + Math.floor(i / cols) * cell, me = i === rank - 1;
        if (me) continue;
        house(cx + 4, cy + 4, cell - 8, i < rank - 1 ? '#d6d1c7' : C.white, i < rank - 1 ? null : C.line);
      }
      { const i = rank - 1, cx = x0 + (i % cols) * cell, cy = y0 + Math.floor(i / cols) * cell;
        house(cx - 4, cy - 6, cell + 8, tone, null);
        g.font = `700 22px ${F}`; const tw = g.measureText('우리 집').width + 24;
        const lx = Math.min(W - 90 - tw, Math.max(90, cx + cell / 2 - tw / 2));
        rr(lx, cy - 50, tw, 36, 18, tone); text('우리 집', lx + tw / 2, cy - 24, 22, 700, C.white); }
      text('← 자산 많은 집', x0, y0 + 5 * cell + 44, 26, 400, C.mute, 'left');
      text('자산 적은 집 →', x0 + cols * cell, y0 + 5 * cell + 44, 26, 400, C.mute, 'right');
    } else if (sp.zones != null) {
      const [med, avg] = sp.line, max = avg * 1.35, x0 = 170, w = 740, y0 = 660, at = (x) => x0 + w * x / max;
      const edges = [x0, at(med), at(avg), x0 + w], lo = edges[sp.zones], hi = edges[sp.zones + 1];
      rr(x0, y0, w, 14, 7, '#ddd8ce'); rr(lo, y0, hi - lo, 14, 7, tone);
      [[med, '가운데'], [avg, '평균']].forEach(([x, t]) => { g.fillStyle = C.mute; g.fillRect(at(x) - 2, y0 - 10, 4, 34); text(`${t} ${(x / 10000).toFixed(1)}억`, at(x), y0 + 70, 26, 400, C.mute); });
      text(sp.lineTag || '', (lo + hi) / 2, y0 - 28, 28, 700, tone);
    } else if (sp.note) {
      text(sp.note, W / 2, 680, 32, 400, C.ink);
    } else if (sp.bar != null) {
      const x0 = 170, w = 740, y0 = 640;
      rr(x0, y0, w, 36, 18, C.white);
      rr(x0, y0, Math.max(36, w * Math.min(100, sp.bar) / 100), 36, 18, C.ok);
      text(sp.barText || '', x0, y0 + 90, 30, 600, C.ink, 'left');
    }
    (sp.src || []).forEach((t, k) => text(t, W / 2, 900 + k * 40, k ? 24 : 26, 400, C.mute));
    text(sp.cta, W / 2, 1140, 52, 800, C.ink);
    text('retire-mates.com', W / 2, 1205, 34, 400, C.mute);
    const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
    return { blob, name: `${(sp.file || 'remate').replace(/\s/g, '')}.png` };
  }

  /* ---------- 페이지 본문 (미리 그리기와 브라우저 공통) ---------- */
  function CalcMain(key, postCard) {
    const c = byKey(key), d = DEF[key];
    const card = postCard || ((slug) => `<a href="/blog/${slug}/">${slug}</a>`);
    return `<div class="rc-page mx-auto max-w-[1200px] px-5">
      <div class="pt-8 sm:pt-12">
        <h1 class="text-2xl font-bold sm:text-3xl">${e(c.h1)}</h1>
        <div class="rc-howwrap mt-3"><p class="text-sm text-muted-foreground">${e(c.lead)}${c.basis ? ' · ' + e(c.basis) : ''}<button type="button" class="rc-q" data-how aria-expanded="false" aria-controls="howpop" aria-label="이 계산기는 이렇게 계산해요"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg></button></p>
          <div class="rc-pop" id="howpop" role="dialog" aria-label="이 계산기는 이렇게 계산해요" hidden><button type="button" class="rc-pop-x" data-how-close aria-label="닫기">×</button><p class="rc-pop-h">이 계산기는 이렇게 계산해요</p>${d.how}<p class="rc-src">자료: ${e(d.sources)}${d.sourceUrl ? ` · <a class="rc-link" href="${d.sourceUrl}" target="_blank" rel="noreferrer">원문 보기</a>` : ''}</p><p class="rc-src">계산은 참고용이에요. 실제와 다를 수 있고, 특정 상품이나 선택을 추천하지 않아요.</p></div></div>
      </div>
      <div id="shared"></div>
      <div class="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <form id="calc" class="space-y-7" novalidate>${d.form().replace('</h2>', '</h2><button type="button" id="reset" class="rc-reset" aria-label="입력값을 처음 값으로" title="처음 값으로"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>처음 값으로</button>')}
        </form>
        <div id="result" aria-live="polite"></div>
      </div>
      <section class="mt-14">
        <h2 class="text-xl font-bold sm:text-2xl">입력이 막막하다면, 먼저 읽어보세요</h2>
        <p class="mt-1 text-sm text-muted-foreground">숫자를 넣기 전에 참고할 글이에요</p>
        <div class="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">${d.guide.map(([s, h]) => card(s, { hint: h })).join('')}</div>
      </section>
      <section class="mt-14 border-t border-border pt-10">
        <h2 class="text-xl font-bold sm:text-2xl">이 결과, 같이 읽어볼까요?</h2>
        <p class="mt-1 text-sm text-muted-foreground">계산 결과와 함께 읽으면 좋은 글이에요</p>
        <div class="rc-rows mt-4 grid gap-x-8">${d.related.map((s) => card(s, { size: 'row' })).join('')}</div>
        <div class="mt-8 flex justify-center"><a class="inline-flex w-full max-w-xs items-center justify-center gap-1 rounded-lg border border-border bg-card py-3 text-sm" href="/blog/">블로그 글 더 보기 →</a></div>
      </section>
      ${OtherCalcs(key)}
    </div>`;
  }

  /* ---------- 브라우저에서 계산 연결 ---------- */
  function init(key) {
    const d = DEF[key], form = document.getElementById('calc'), out = document.getElementById('result');
    const $ = (id) => document.getElementById(id);
    const inputs = [...form.querySelectorAll('input[type=number]')];
    const params = new URLSearchParams(location.search);

    // 공유 화면에서 '○○하기'로 넘어오면 무조건 처음 값으로 (브라우저가 이전 입력을 되살려도 덮어써요)
    if (params.get('from') === 'shared') {
      inputs.forEach((el) => { el.value = el.dataset.default; });
      form.querySelectorAll('[data-chips]').forEach((g) => [...g.children].forEach((b, j) => b.setAttribute('aria-pressed', j === Number(g.dataset.default))));
    }
    // 글·다른 계산기에서 넘어온 값 채우기 (?gt=30000&gy=2)
    inputs.forEach((el) => { if (params.has(el.id) && Number.isFinite(Number(params.get(el.id)))) el.value = params.get(el.id); });
    form.querySelectorAll('[data-chips]').forEach((g) => {
      const i = Number(params.get(g.dataset.chips));
      if (params.has(g.dataset.chips) && g.children[i]) [...g.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    });

    // 공유받은 링크(?…&s=1)로 들어왔는지. 입력값은 위에서 이미 채웠어요
    let isShared = params.get('s') === '1';
    const linkShared = isShared, sharedHtml = isShared && d.sharedView ? d.sharedView(params) : null;
    if (d.sharedView && !sharedHtml) isShared = false; // 잘못된 공유 링크면 그냥 계산기
    if (params.has('gyrs')) ST.goalYears = Number(params.get('gyrs')) || ST.goalYears;
    if (params.has('myrs')) ST.monYears = Number(params.get('myrs')) || ST.monYears;
    const v = {
      num: (id) => { const el = $(id); return !el || el.value === '' ? NaN : Math.max(0, Number(el.value)); },
      chip: (id) => { const b = form.querySelector(`[data-chips="${id}"] [aria-pressed="true"]`); return b ? Number(b.dataset.i) : 0; },
    };
    const readout = () => form.querySelectorAll('.rc-read').forEach((p) => { const x = v.num(p.dataset.for); p.textContent = x > 0 ? '= ' + won(x) : ''; });

    // 입력칸마다 지우기(x) 버튼
    const CLEAR = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="h-4 w-4"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6" stroke="var(--card)" stroke-width="2" stroke-linecap="round"/></svg>';
    const clears = inputs.map((el) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'clear-btn'; b.setAttribute('aria-label', '입력한 값 지우기'); b.innerHTML = CLEAR;
      b.addEventListener('click', () => { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); el.focus(); });
      el.after(b); return b;
    });
    const syncClear = () => inputs.forEach((el, i) => { clears[i].hidden = el.value === ''; });

    // 측정: 처음 만져본 뒤 2초 지나 한 번만 보냄 (입력할 때마다 보내지 않게)
    let sent = false, timer = null, last = null;
    const from = params.get('from') || (linkShared ? 'shared' : [...params.keys()].some((k) => k !== 'notrack') ? 'post_link' : 'direct');
    const touched = () => { if (sent) return; clearTimeout(timer); timer = setTimeout(() => { sent = true; if (typeof track === 'function') track('calculate', { calc: key, from, result: last?.result || '' }); }, 2000); };

    // 항목별 순자산 (또래 비교)
    const netOpen = form.querySelector('[data-netopen]');
    const netCalc = () => {
      if (!$('netbox') || $('netbox').hidden) return;
      const g = (id) => v.num(id) || 0, have = NET_ITEMS.reduce((a, [i]) => a + g(i), 0), net = have - g('nb_debt');
      $('nb_net').textContent = won(net); $('nb_nohome').textContent = won(net - g('nb_home'));
      if ([...NET_ITEMS.map((x) => x[0]), 'nb_debt'].some((id) => $(id).value !== '')) $('pnet').value = Math.max(0, Math.round(net));
    };
    if (netOpen) netOpen.addEventListener('click', () => {
      const box = $('netbox'); box.hidden = !box.hidden;
      netOpen.setAttribute('aria-expanded', !box.hidden);
      netOpen.textContent = box.hidden ? '순자산을 모르겠어요 · 항목별로 계산하기' : '항목별 계산 접기';
      run();
    });

    function run() { netCalc(); readout(); syncClear(); last = d.calc(v); out.innerHTML = last.html; if (d.after) d.after(v, $); }

    form.addEventListener('input', () => { run(); touched(); });
    form.addEventListener('click', (ev) => {
      const chip = ev.target.closest('[data-chips] button');
      if (chip) { [...chip.parentElement.children].forEach((b) => b.setAttribute('aria-pressed', b === chip)); run(); touched(); return; }
      const q = ev.target.closest('.rc-quick button');
      if (q) { $(q.parentElement.dataset.for).value = q.dataset.set; run(); touched(); }
    });
    form.addEventListener('submit', (ev) => ev.preventDefault());
    $('reset').addEventListener('click', () => {
      inputs.forEach((el) => { el.value = el.dataset.default; });
      form.querySelectorAll('[data-chips]').forEach((g) => [...g.children].forEach((b, j) => b.setAttribute('aria-pressed', j === Number(g.dataset.default))));
      run();
    });
    out.addEventListener('click', async (ev) => {
      const my = ev.target.closest('[data-mon-years]');
      if (my) { ST.monYears = Number(my.dataset.monYears); run(); return; }
      const gy = ev.target.closest('[data-goal-years]');
      if (gy) { ST.goalYears = Number(gy.dataset.goalYears); run(); return; }
      const im = ev.target.closest('[data-save-img]');
      if (im) {
        const label = im.textContent;
        im.textContent = '만드는 중…';
        try {
          const { blob, name } = await cardImage(JSON.parse(im.dataset.saveImg)), file = new File([blob], name, { type: 'image/png' });
          if (typeof track === 'function') track('share', { calc: key, method: 'image' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); }
          else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
          im.textContent = '저장했어요';
        } catch (_) { im.textContent = label; return; }
        setTimeout(() => { im.textContent = label; }, 1600);
        return;
      }
      const b = ev.target.closest('[data-share]'); if (!b) return;
      const q = new URLSearchParams();
      if (d.shareQuery) Object.entries(d.shareQuery(v)).forEach(([k, x]) => q.set(k, x));
      else {
        inputs.forEach((el) => { if (el.value !== '' && !el.closest('[hidden]')) q.set(el.id, el.value); });
        form.querySelectorAll('[data-chips]').forEach((g) => q.set(g.dataset.chips, v.chip(g.dataset.chips)));
      }
      if (key === 'goal') q.set('gyrs', ST.goalYears);
      if (key === 'monthly') q.set('myrs', ST.monYears);
      q.set('s', '1');
      const url = `${location.origin}${location.pathname}?${q}`, text = b.dataset.share, label = b.textContent;
      if (typeof track === 'function') track('share', { calc: key, method: text && navigator.share ? 'native' : 'copy' });
      try {
        if (text && navigator.share) { await navigator.share({ title: document.title, text, url }); return; }
        await navigator.clipboard.writeText(text ? `${text} ${url}` : url);
        b.textContent = '복사했어요'; setTimeout(() => { b.textContent = label; }, 1600);
      } catch (_) { /* 공유 창을 닫은 경우 */ }
    });
    run();

    // 공유받은 화면: 헤더·푸터 없이 보낸 사람의 결과 화면 그대로 한 장. '나도 해보기'를 누르면 계산기가 열려요
    if (isShared) {
      const page = $('shared').closest('.rc-page');
      $('shared').innerHTML = `<div class="rc-shared-view"><p class="rc-k mb-3">리메이트 ${e(byKey(key).tab)} 결과</p>${sharedHtml || last.html}
        <button type="button" class="rc-next w-full" data-try>${e(byKey(key).try)} →</button><a class="rc-other" href="/">다른 계산기 보기</a></div>`;
      $('shared').querySelectorAll('.rc-share, #result .rc-next, .rc-leadrow .rc-chips, .rc-shared-view > .rc-next:not([data-try])').forEach((x) => x.remove());
      $('shared').querySelectorAll('.rc-shared-view a.rc-next').forEach((x) => x.remove());
      page.classList.add('rc-is-shared'); document.body.classList.add('rc-share-mode');
      if (typeof track === 'function') track('open_shared', { calc: key });
      // 누르면 공유 화면은 없애고, 처음 값으로 된 계산기 페이지로 새로 들어가요
      $('shared').querySelector('[data-try]').addEventListener('click', () => {
        if (typeof track === 'function') track('shared_try', { calc: key });
        location.assign(location.pathname + '?from=shared');
      });
    }
  }

  G.RemateCalc = { CALC_LIST, HeaderNav, MobileNav, OtherCalcs, CalcMain, headFor: (key) => (DEF[key].head ? DEF[key].head() : ''), init, won, cardImage, severanceTax };
})(typeof window !== 'undefined' ? window : globalThis);
