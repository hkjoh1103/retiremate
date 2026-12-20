/* 리메이트 은퇴 테스트 · v12 (2026.12.16) — 예상 생활비 자동 제안
   계산 방식은 'ReMate V2 참고본'(experience.js budgetPlan, app.js drawBudget) 그대로예요. 모양은 v10(리메이트 스타일)이에요.
   - 통계 기준 생활비: 국민연금연구원 제10차 국민노후보장패널 부가조사 (적정 생활비, 1인 197.6만 원 · 부부 298.1만 원)
   - 선택한 삶에 더해 보는 예산: 통계가 아니라 리메이트의 '가정' 범위예요. 화면에도 그렇게 적어요.
   - 집세·대출·이사·미래 물가는 넣지 않고 '포함하지 않은 비용'으로 보여 줘요.
   - 사용자가 처음부터 입력하지 않아요. 원할 때만 '조정하기'를 열어요.
   금액은 모두 만 원, 한 달 기준이에요. 물가 보정은 하지 않았어요(v17: '오늘 물가 기준' 표현을 뺐어요). v18: 설명·금액 머리·계산기 안내·연금 안내 문구만 바꿨어요. */
(function () {
  'use strict';
  const SRC = {
    name: '국민연금연구원 「제10차 국민노후보장패널 부가조사」', year: '2024년 조사 · 2025년 12월 31일 발표', who: '전국 50세 이상 8,394명',
    one: { min: 139.2, ok: 197.6 }, two: { min: 216.6, ok: 298.1 },
    url: 'https://www.nps.or.kr/pnsgdnc/nscvrgdata/getOHAE0002M1.do?pstId=ZZ202500000000001624',
  };
  const ITEM_COLOR = { travel: '#4f7f95', hobby: '#c3913f', health: '#7f9e86', pet: '#9a7f70', meet: '#b8653d' };
  const has = (xs, re) => xs.some(x => re.test(x));
  const L = (S, id) => (S[id] || []).filter(x => x && !/모르겠|떠오르는|딱히/.test(x));

  // V2 budgetPlan 그대로 (보기 글자로 찾아요)
  function plan(S) {
    const where = L(S, 'where'), home = L(S, 'home'), people = L(S, 'who'), acts = L(S, 'activity'), dream = L(S, 'dream');
    const items = [], item = (id, name, lo, hi, why) => items.push({ id, name, lo, hi, why });
    const mobile = has(where, /여러 도시/);
    if (mobile || has(acts, /여행/) || has(dream, /여행/)) item('travel', '여행·이동 추가 예산', mobile ? 40 : 20, mobile ? 100 : 60, mobile ? '여러 지역에서 지내는 생활' : '평소보다 자주 떠나는 여행');
    if (has(acts, /창작|배우기|사업/) || has(home, /작업실/)) item('hobby', '배움·작업 추가 예산', 10, 30, '수강료·재료·작업 도구 등');
    if (has(acts, /운동/) || has(dream, /건강/)) item('health', '운동·자기관리 추가 예산', 10, 30, '운동 시설·건강관리 등');
    if (has(people, /반려동물/)) item('pet', '반려생활 추가 예산', 10, 20, '반려동물과 함께 지내는 생활');
    if (has(acts, /가족이나 친구/)) item('meet', '모임·외식 추가 예산', 10, 20, '함께 보내는 여가 시간');
    const housing = has(home, /지금 살고/) ? '현재 주거 형태를 유지한다고 가정했어요. 별도 임대료·대출 상환액은 상황에 따라 확인해 주세요.' : '이사·집 구입 비용과 별도 임대료·대출 상환액은 정보가 없어 추가 산정하지 않았어요.';
    const spouse = people.includes('배우자 또는 연인');
    return { items, housing, other: has(people, /자녀|부모님|손주/), spouse, earn: has(acts, /사업/) || has(dream, /사업/) };
  }
  const fmt = x => (Math.round(x * 10) / 10).toLocaleString('ko-KR', { maximumFractionDigits: 1 });
  const r10 = x => (Math.round(x / 10) * 10).toLocaleString('ko-KR');
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function mount(el, S, o = {}) {
    const P = plan(S);
    // V2: 배우자를 고르면 부부 2인으로 먼저 보여 주고, 바꿀 수 있어요
    const st = { hh: o.hh || (P.spouse ? 'two' : 'one'), level: 'ok', custom: {}, touched: new Set() };
    const track = o.track || (() => {});
    const once = (item, way) => { if (st.touched.has(item)) return; st.touched.add(item); track('retirement_cost_adjust', { item, way }); };
    const range = () => { const b = SRC[st.hh][st.level]; let lo = b, hi = b; P.items.forEach(it => { const c = st.custom[it.id]; lo += c ?? it.lo; hi += c ?? it.hi; }); return { b, lo, hi, mid: Math.round((lo + hi) / 2) }; };

    el.innerHTML = `
 <p class="lab rv" style="color:#7d8a80">예상 생활비</p>
 <h2 class="big ink rv">이런 일상을 살아가려면<br>한 달에 얼마가 필요할까요?</h2>
 <p class="pp rv">당신이 선택한 일상을 바탕으로 한 달 생활비를 가늠해 봤어요. 필요한 경우 아래에서 조정할 수 있어요.</p>

 <div class="c-hh rv">
  <p class="c-q">생활비를 함께 쓰는 사람</p>
  <div class="c-seg" role="group" aria-label="생활비를 함께 쓰는 사람"><button type="button" data-hh="one">나 혼자</button><button type="button" data-hh="two">부부 2인</button></div>
  <p class="c-hint" data-hhnote></p>
 </div>

 <div class="c-total rv" aria-live="polite">
  <p class="c-k" data-head></p>
  <p class="c-n" data-amount></p>
  <p class="c-u">조사 자료의 기본 생활비(2024년 조사) + 리메이트가 가정한 추가 활동비예요. 물가 변화는 반영하지 않았고, 실제 지출을 예측한 금액은 아니에요.</p>
  <div class="c-bar" data-bar></div>
  <div class="c-rows" data-rows></div>
 </div>

 <div class="c-once rv"><p>포함하지 않은 비용</p><ul>
  <li>${esc(P.housing)}</li>
  ${P.other ? '<li>자녀·부모님·손주와 함께하는 비용은 동거 여부를 알 수 없어 따로 계산하지 않았어요.</li>' : ''}
  <li>미래 물가 상승은 반영하지 않았어요. 정밀한 재무 분석이 아니에요.</li></ul></div>

 <details class="c-more rv" data-adj><summary>내 예산에 맞게 조정하기</summary>
  <p class="c-small">입력하지 않아도 제안 금액으로 볼 수 있어요. 바꾸고 싶은 것만 골라 주세요.</p>
  <div class="c-card"><div class="c-ct"><p>기본 생활비 수준</p><b data-basev></b></div>
   <div class="c-seg sm" role="group" aria-label="생활 수준"><button type="button" data-lv="min">최소 생활비<small data-lvn="min"></small></button><button type="button" data-lv="ok">적정 생활비<small data-lvn="ok"></small></button></div></div>
  ${P.items.map(it => { const mid = Math.round((it.lo + it.hi) / 2); return `<div class="c-card"><div class="c-ct"><p><i style="background:${ITEM_COLOR[it.id]}"></i>${it.name}</p><b data-v="${it.id}"></b></div>
   <p class="c-d">${esc(it.why)} · 리메이트 가정 ${it.lo}~${it.hi}만 원</p>
   <div class="c-chips" role="group" aria-label="${it.name}">${[0, it.lo, mid, it.hi].map(v => `<button type="button" data-pick="${it.id}" data-val="${v}">${v}만 원</button>`).join('')}</div></div>`; }).join('')}
  <button type="button" class="pbtn line" data-reset style="margin-top:12px">리메이트 제안으로 되돌리기</button>
 </details>

 <details class="c-src rv"><summary>금액 산정 기준</summary>
  <div class="c-sc"><p class="c-sn">기본 생활비 (조사 자료)</p><dl>
   <dt>원문</dt><dd>${SRC.name} · <a href="${SRC.url}" target="_blank" rel="noopener">국민연금공단 조사 결과 보기</a></dd>
   <dt>조사 연도</dt><dd>${SRC.year}</dd><dt>조사 대상</dt><dd>${SRC.who}</dd>
   <dt>금액</dt><dd>적정 생활비 개인 197.6만 원 · 부부 298.1만 원 (최소 139.2만 원 · 216.6만 원)</dd>
   <dt>성격</dt><dd>실제 지출 평균이 아니라, 응답자가 노후에 필요하다고 생각한 월 생활비예요.</dd></dl></div>
  <div class="c-sc"><p class="c-sn">추가 활동비 (리메이트 가정)</p><dl>
   <dt>성격</dt><dd>고른 일상에 따라 기본 생활비보다 더 쓸 수 있는 금액을 리메이트가 가정한 범위예요. 조사 자료나 실제 가격이 아니에요.</dd>
   <dt>겹칠 가능성</dt><dd>기본 생활비에 이미 들어 있는 비용일 수 있어요. 그렇다면 조정하기에서 0원으로 바꿔 주세요.</dd></dl></div>
 </details>

 <div class="c-next rv">
  <p class="lab" style="color:#7d8a80;margin:0 0 6px">그렇다면,</p>
  <h3>나는 언제 이 삶을<br>시작할 수 있을까?</h3>
  <p class="pp" data-cta></p>
  <a class="pbtn dark calc" id="calc" target="_blank" rel="noopener"></a>
  <p class="pnote">계산기에는 ${P.earn ? '국민연금이나 은퇴 후 소득' : '국민연금'}을 넣는 칸이 따로 없어요. 은퇴하자마자 받는 돈이라면 월 생활비에서 그만큼 빼고 넣어 볼 수 있고, 은퇴보다 늦게 받기 시작한다면 그대로 넣어 두는 편이 안전해요.</p>
 </div>`;

    const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
    function draw() {
      const R = range(), two = st.hh === 'two';
      $$('[data-hh]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hh === st.hh)));
      $('[data-hhnote]').textContent = '함께 시간을 보내는 사람과 생활비를 공유하는 사람은 다를 수 있어요. ' + (two ? '부부 2인' : '1인') + ' 기준으로 ' + (st.touched.has('household') ? '보여 드려요.' : '먼저 표시했어요.');
      $('[data-head]').textContent = '가정에 따른 월 생활비 예시 · ' + (two ? '부부 2인' : '1인') + ' 기준';
      $('[data-amount]').innerHTML = R.lo === R.hi ? `약 <b>${fmt(R.lo)}</b><span>만 원</span>` : `약 <b>${r10(R.lo)}~${r10(R.hi)}</b><span>만 원</span>`;
      const max = Math.max(R.hi, R.b * 1.2);
      $('[data-bar]').innerHTML = `<span style="width:${R.b / max * 100}%;background:#2F5D50" title="기본 생활비 (조사 자료)"></span>` + P.items.map(it => { const c = st.custom[it.id], v = c ?? it.hi; return v ? `<span class="${c == null ? 'rg' : ''}" style="width:${v / max * 100}%;background:${ITEM_COLOR[it.id]}" title="${it.name}"></span>` : ''; }).join('');
      $('[data-rows]').innerHTML = `<div class="c-row"><span><i style="background:#2F5D50"></i>기본 생활비<em class="tag-s">조사 자료</em></span><b>${fmt(R.b)}만 원</b></div>`
        + (P.items.length ? `<p class="c-rh">추가 활동비 <em class="tag-a">리메이트 가정</em></p>` + P.items.map(it => { const c = st.custom[it.id]; return `<div class="c-row"><span><i style="background:${ITEM_COLOR[it.id]}"></i>${it.name}<small>${esc(it.why)}</small></span><b>${c != null ? fmt(c) + '만 원' : it.lo + '~' + it.hi + '만 원'}</b></div>`; }).join('')
          : '<p class="c-small">추가 활동 예산은 따로 제안하지 않았어요. 실제 생활비는 주거·가족 상황에 따라 달라질 수 있어요.</p>');
      $$('[data-lv]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lv === st.level)));
      $$('[data-lvn]').forEach(x => (x.textContent = fmt(SRC[st.hh][x.dataset.lvn]) + '만 원'));
      const bv = $('[data-basev]'); if (bv) bv.textContent = fmt(R.b) + '만 원';
      P.items.forEach(it => { const c = st.custom[it.id]; const b = $(`[data-v="${it.id}"]`); if (b) b.textContent = c != null ? fmt(c) + '만 원' : '제안 ' + it.lo + '~' + it.hi + '만 원';
        $$(`[data-pick="${it.id}"]`).forEach(x => x.setAttribute('aria-pressed', String(c != null && +x.dataset.val === c))); });
      $('[data-cta]').innerHTML = `은퇴자금 계산기에서 현재 나이, 자산, 예상 생활비 등 준비 상황을 입력해 보세요. 제안 범위의 중간값 <b>월 ${R.mid.toLocaleString('ko-KR')}만 원</b>을 미리 넣어 둘게요.`;
      const a = $('#calc'); a.textContent = '이 생활을 위한 은퇴자금 계산하기';
      if (o.calc) a.href = `${o.calc}?monthlySpend=${R.mid}&focus=currentAge,currentAssets,monthlySaving&from=retirement_test`;
      if (o.onchange) o.onchange(st, R);
    }
    el.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.hh) { st.hh = t.dataset.hh; st.touched.add('household'); /* v16: 가구 선택은 retirement_cost_household 하나로만 보내요 */ track('retirement_cost_household', { who: st.hh === 'one' ? 'single' : 'couple' }); }
      else if (t.dataset.lv) { st.level = t.dataset.lv; once('basic', t.dataset.lv); }
      else if (t.dataset.pick) { st.custom[t.dataset.pick] = +t.dataset.val; once(t.dataset.pick, +t.dataset.val ? 'chip' : 'none'); }
      else if (t.hasAttribute('data-reset')) { st.custom = {}; st.level = 'ok'; track('retirement_cost_adjust', { item: 'reset', way: 'reset' }); }
      else return;
      draw();
    });
    $('#calc').addEventListener('click', () => track('retirement_calculator_click', { who: st.hh === 'one' ? 'single' : 'couple', level: st.level, adjusted: Object.keys(st.custom).length > 0 || st.level !== 'ok', from_section: 'cost' }));
    draw();
    return { st, plan: P, range, set: (k, v) => { st[k] = v; draw(); } };
  }

  const css = `
.c-hh{margin-top:20px}.c-q{font-size:15px;font-weight:700;margin:0 0 8px;color:var(--ink)}
.c-hint{font-size:13px;line-height:1.7;color:#777;margin:8px 0 0}
.c-seg{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.c-seg button{min-height:46px;border-radius:12px;border:1px solid #E4E0D8;background:#fff;color:#222;font-size:15px;font-weight:600;line-height:1.3;padding:6px 8px}
.c-seg button[aria-pressed=true]{background:#2F5D50;border-color:#2F5D50;color:#fff}
.c-seg button small{display:block;font-size:12px;font-weight:500;opacity:.8}
.c-seg.sm{margin-top:10px}.c-seg.sm button{font-size:14px;min-height:44px}
.c-total{background:#fff;border:1px solid #E4E0D8;border-radius:12px;padding:20px;margin-top:18px}
.c-k{font-size:13px;font-weight:700;color:#2F5D50;margin:0}
.c-n{margin:6px 0 0;font-size:18px;font-weight:700;color:var(--ink);letter-spacing:-.02em}
.c-n b{font-size:38px;font-weight:800;letter-spacing:-.04em;margin:0 2px}.c-n span{font-size:18px}
.c-u{font-size:12.5px;line-height:1.6;color:#777;margin:6px 0 0}
.c-bar{display:flex;gap:3px;height:14px;margin:16px 0 0;border-radius:99px;overflow:hidden}
.c-bar span{display:block;height:100%;min-width:6px}.c-bar span.rg{opacity:.55;background-image:repeating-linear-gradient(135deg,#fff0 0 4px,#ffffff66 4px 6px)!important}
.c-rows{margin-top:12px}
.c-row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:8px 0;border-top:1px solid #F0EDE6;font-size:14px;color:#333}
.c-row:first-child{border-top:0}.c-row span{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}.c-row small{flex-basis:100%;padding-left:18px;font-size:12px;color:#888}
.c-row b{white-space:nowrap;color:var(--ink)}
.c-row i,.c-ct i{display:inline-block;width:10px;height:10px;border-radius:3px;flex:none}
.c-rh{font-size:12.5px;font-weight:700;color:#777;margin:12px 0 2px}
.tag-s,.tag-a{font-style:normal;font-size:11px;font-weight:700;padding:1px 7px;border-radius:99px}
.tag-s{background:#EAF2EE;color:#2F5D50}.tag-a{background:#F6EAD3;color:#9a6a1f}
.c-once{margin-top:12px;padding:12px 16px;border-radius:12px;background:#F2EEE6}
.c-once p{font-size:13px;font-weight:700;color:#7a6f5c;margin:0 0 6px}.c-once ul{padding-left:16px;margin:0;display:grid;gap:4px}.c-once li{font-size:13px;line-height:1.6;color:#5c554a}
.c-small{font-size:13px;line-height:1.7;color:#777;margin:8px 0 0}
.c-more{margin-top:14px}.c-more summary{font-size:14px;font-weight:700;color:#2F5D50;cursor:pointer;padding:8px 0}
.c-card{background:#fff;border:1px solid #E4E0D8;border-radius:12px;padding:14px 16px;margin-top:10px}
.c-ct{display:flex;align-items:center;justify-content:space-between;gap:8px}
.c-ct p{display:flex;align-items:center;gap:8px;margin:0;font-size:15px;font-weight:800;color:var(--ink)}
.c-ct b{font-size:13.5px;white-space:nowrap;color:var(--ink)}
.c-d{font-size:12.5px;line-height:1.6;color:#777;margin:6px 0 0}
.c-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.c-chips button{min-height:42px;padding:6px 13px;border-radius:99px;border:1px solid #E4E0D8;background:#fff;color:#222;font-size:14px;font-weight:700}
.c-chips button[aria-pressed=true]{background:#2F5D50;border-color:#2F5D50;color:#fff}
.c-src{margin-top:16px;border-top:1px solid #E4E0D8;padding-top:12px}
.c-src summary{font-size:14px;font-weight:700;color:#2F5D50;cursor:pointer}
.c-sc{margin-top:12px;padding:12px 14px;border-radius:12px;background:#F5F3EE}
.c-sn{font-size:13.5px;font-weight:800;color:#2F5D50;margin:0 0 6px}
.c-sc dl{display:grid;grid-template-columns:72px 1fr;gap:4px 8px;margin:0}
.c-sc dt{font-size:12px;font-weight:700;color:#8a958d}.c-sc dd{margin:0;font-size:12.5px;line-height:1.6;color:#5c6961}.c-sc a{color:#2F5D50;font-weight:700}
.c-next{margin-top:34px;background:#fff;border:1px solid #E4E0D8;border-radius:12px;padding:22px 20px}
.c-next h3{font-size:24px;line-height:1.35;margin:0;letter-spacing:-.03em;color:var(--ink)}
.c-next a.pbtn{margin-top:16px}`;
  if (!document.getElementById('rmc-css')) { const s = document.createElement('style'); s.id = 'rmc-css'; s.textContent = css; document.head.appendChild(s); }
  window.RMC = { SRC, plan, mount };
})();
