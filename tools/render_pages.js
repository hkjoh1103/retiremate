#!/usr/bin/env node
/* 글 페이지 미리 그리기: posts.js + site.js의 PostPage()로 글마다
   blog/{slug}/index.html을 만들고, sitemap.xml과 rss.xml도 새로 씁니다.
   직접 실행할 일은 없어요. tools/build_posts.py가 마지막에 불러요. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://retire-mates.com';

const ctx = { URLSearchParams };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'posts.js'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'site.js'), 'utf8')
  + '\n' + fs.readFileSync(path.join(ROOT, 'calcs.js'), 'utf8')
  + '\nthis.POSTS = POSTS; this.PostPage = PostPage; this.PostCard = PostCard; this.getPost = getPost; this.esc = esc;', ctx);
const { POSTS, PostPage, PostCard, getPost, esc, RemateCalc } = ctx;

// 헤더: <!--HEADER--> 자리를 calcs.js의 SiteHeader(홈과 같은 헤더)로 채워요
// 배포마다 CSS·JS 주소 끝에 버전(?v=빌드 시각)을 붙여서, 방문자 브라우저가 옛 파일을 쓰지 않게 해요
const STAMP = new Date().toISOString().replace(/\D/g, '').slice(0, 12);
const bust = (html) => html.replace(/(\/(?:style\.css|site\.js|calcs\.js|posts\.js))(?:\?v=\d+)?"/g, `$1?v=${STAMP}"`);
const fillNav = (html, active, file) => {
  const re = /<!--HEADER-->[\s\S]*?<!--\/HEADER-->/;
  if (!re.test(html)) throw new Error(`${file}에 <!--HEADER--> 자리가 없어요`);
  return bust(html.replace(re, () => `<!--HEADER-->${ctx.RemateCalc.SiteHeader(active)}<!--/HEADER-->`));
};
const tpl = fillNav(fs.readFileSync(path.join(__dirname, 'post_template.html'), 'utf8').replace(/^<!--.*?-->\n/, ''), 'blog', 'post_template.html');
const iso = (d) => d.replace(/\./g, '-');
const abs = (p) => SITE + p;

// 지난 생성물 지우기 (원고에서 빠진 글이 남지 않게)
for (const d of fs.readdirSync(path.join(ROOT, 'blog'), { withFileTypes: true })) {
  if (d.isDirectory()) fs.rmSync(path.join(ROOT, 'blog', d.name), { recursive: true });
}

for (const p of POSTS) {
  const url = `${SITE}/blog/${p.slug}/`;
  const title = p.seoTitle || `${p.title} | 리메이트`;
  const desc = p.seoDescription || p.subtitle;
  const image = abs(p.image);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: desc, image: [image],
      datePublished: iso(p.date), dateModified: iso(p.date), inLanguage: 'ko-KR', mainEntityOfPage: url,
      keywords: (p.keywords || []).join(', '), articleSection: p.category,
      author: { '@type': 'Organization', name: '리메이트', url: SITE + '/' },
      publisher: { '@type': 'Organization', name: '리메이트', url: SITE + '/', logo: { '@type': 'ImageObject', url: abs('/assets/icons/apple-touch-icon.png') } } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '리메이트', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: '블로그', item: SITE + '/blog/' },
      { '@type': 'ListItem', position: 3, name: p.title, item: url } ] },
  ];
  const meta = [
    `<meta name="description" content="${esc(desc)}">`,
    p.keywords?.length ? `<meta name="keywords" content="${esc(p.keywords.join(', '))}">` : '',
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:site_name" content="리메이트 ReMate">`,
    `<meta property="og:locale" content="ko_KR">`,
    `<meta property="og:title" content="${esc(p.title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="article:published_time" content="${iso(p.date)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n');
  const html = tpl.replace('{{TITLE}}', () => esc(title)).replace('{{META}}', () => meta).replace('{{MAIN}}', () => PostPage(p));
  const dir = path.join(ROOT, 'blog', p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// 계산기 페이지: calculator/{key}/index.html (은퇴 계산기는 손으로 쓴 calculator/retire/index.html 그대로)
const calcTpl = fs.readFileSync(path.join(__dirname, 'calc_template.html'), 'utf8').replace(/^<!--.*?-->\n/, '');
const calcPages = RemateCalc.CALC_LIST.filter((c) => c.key !== 'retire');
const card = (slug, opts) => { const p = getPost(slug); if (!p) throw new Error('계산기에 걸린 글이 없어요: ' + slug); return PostCard(p, opts); };
for (const c of calcPages) {
  const url = SITE + c.path, image = abs(c.image);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: `리메이트 ${c.tab} 계산기`, url, applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web', inLanguage: 'ko-KR', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' }, description: c.seoDesc },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '리메이트 계산기', item: SITE + '/calculator/retire/' },
      { '@type': 'ListItem', position: 2, name: c.tab, item: url } ] },
  ];
  const meta = [
    `<meta name="description" content="${esc(c.seoDesc)}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="리메이트 ReMate">`,
    `<meta property="og:locale" content="ko_KR">`,
    `<meta property="og:title" content="${esc(c.seoTitle)}">`,
    `<meta property="og:description" content="${esc(c.seoDesc)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
    RemateCalc.headFor(c.key),
  ].filter(Boolean).join('\n');
  const html = calcTpl.replace('{{TITLE}}', () => esc(c.seoTitle)).replace('{{META}}', () => meta)
    .replace('{{MAIN}}', () => RemateCalc.CalcMain(c.key, card)).replace('{{KEY}}', () => c.key);
  const page = fillNav(html, c.key, c.path);
  const dir = path.join(ROOT, c.path);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page);
}
// 손으로 쓴 페이지들의 헤더 메뉴도 같은 목록으로 맞춰요
// 홈(/index.html)은 자기 헤더를 쓰는 손으로 쓴 페이지라, 휴대폰 전체 메뉴(<!--SHM-->)만 같은 것으로 채워요
{ const f = path.join(ROOT, 'index.html'), re = /<!--SHM-->[\s\S]*?<!--\/SHM-->/, h = fs.readFileSync(f, 'utf8');
  if (!re.test(h)) throw new Error('index.html에 <!--SHM--> 자리가 없어요');
  fs.writeFileSync(f, h.replace(re, () => `<!--SHM-->${RemateCalc.MobileMenu('test')}<!--/SHM-->`)); }
const RETIRE = 'calculator/retire/index.html';
fs.writeFileSync(path.join(ROOT, RETIRE), fillNav(fs.readFileSync(path.join(ROOT, RETIRE), 'utf8'), 'retire', RETIRE)
  .replace(/<!--OTHERS-->[\s\S]*?<!--\/OTHERS-->/, () => `<!--OTHERS-->${RemateCalc.OtherCalcs('retire')}<!--/OTHERS-->`));
for (const [f, a] of [['blog/index.html', 'blog'], ['404.html', '']]) fs.writeFileSync(path.join(ROOT, f), fillNav(fs.readFileSync(path.join(ROOT, f), 'utf8'), a, f));

// sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const latest = POSTS.map((p) => iso(p.date)).sort().pop() || today;
const urls = [[SITE + '/', today], [SITE + '/test/', today], [SITE + '/calculator/retire/', today], ...calcPages.map((c) => [SITE + c.path, today]), [SITE + '/blog/', latest], ...POSTS.map((p) => [`${SITE}/blog/${p.slug}/`, iso(p.date)])];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join('\n') + '\n</urlset>\n');

// rss.xml: 네이버 서치어드바이저 등에 내는 새 글 목록 (최근 글부터)
const rfc822 = (d) => new Date(`${iso(d)}T09:00:00+09:00`).toUTCString().replace('GMT', '+0000');
const num = (p) => parseInt(String(p.id).replace(/\D/g, ''), 10) || 0;
const feed = [...POSTS].sort((a, b) => iso(b.date).localeCompare(iso(a.date)) || num(b) - num(a));
const cdata = (s) => String(s || '').replace(/]]>/g, ']]]]><![CDATA[>');
fs.writeFileSync(path.join(ROOT, 'rss.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n'
  + `  <title>리메이트 블로그</title>\n  <link>${SITE}/blog/</link>\n  <description>은퇴 준비를 숫자로 쉽게 풀어 드려요. 은퇴 나이, 은퇴 자금, 은퇴 후 삶과 건강 이야기.</description>\n`
  + `  <language>ko</language>\n  <lastBuildDate>${new Date().toUTCString().replace('GMT', '+0000')}</lastBuildDate>\n`
  + `  <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml"/>\n`
  + feed.map((p) => {
    const url = `${SITE}/blog/${p.slug}/`;
    return `  <item>\n    <title><![CDATA[${cdata(p.title)}]]></title>\n    <link>${url}</link>\n    <guid isPermaLink="true">${url}</guid>\n`
      + `    <description><![CDATA[${cdata(p.seoDescription || p.subtitle)}]]></description>\n    <category><![CDATA[${cdata(p.category)}]]></category>\n`
      + `    <pubDate>${rfc822(p.date)}</pubDate>\n  </item>`;
  }).join('\n') + '\n</channel>\n</rss>\n');

console.log(`글 페이지 ${POSTS.length}개 → blog/{slug}/index.html, 계산기 ${calcPages.length}개 → calculator/{key}/index.html, sitemap.xml 주소 ${urls.length}개, rss.xml 글 ${feed.length}개`);
