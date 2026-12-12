// 학원 이야기 탭: 네이버 블로그(happyjames43) RSS에서 정해진 카테고리 글만 골라 보내 줍니다.
// 주소: /api/blog   (홈페이지의 js/notices.js가 불러옵니다)
const BLOG_ID = 'happyjames43';

// 보여 줄 카테고리. 왼쪽은 홈페이지에 표시할 이름, 오른쪽은 그 아래 하위 카테고리 이름들.
// ※ 네이버 RSS는 하위 카테고리 글에 하위 카테고리 이름만 적어 주므로, 하위 카테고리 이름을 여기에 꼭 적어 주세요.
const CATEGORIES = {
  'jT 영어학원': ['영어교실 이벤트', '영어교실 교재'],
  'jT 수학학원': [],
};

const norm = s => s.replace(/\s+/g, '').toLowerCase();
const LOOKUP = new Map();
for (const [main, subs] of Object.entries(CATEGORIES)) for (const name of [main, ...subs]) LOOKUP.set(norm(name), main);

const pick = (xml, tag) => {
  const m = xml.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, '').trim() : '';
};
const text = html => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();

export default async () => {
  try {
    const res = await fetch(`https://rss.blog.naver.com/${BLOG_ID}.xml`, { headers: { 'User-Agent': 'Mozilla/5.0 (jT homepage)' } });
    if (!res.ok) throw new Error('RSS ' + res.status);
    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
      const main = LOOKUP.get(norm(pick(it, 'category')));
      if (!main) return null;
      const summary = text(pick(it, 'description'));
      const d = new Date(pick(it, 'pubDate'));
      return {
        category: main,
        title: text(pick(it, 'title')),
        link: pick(it, 'link').split('?')[0],
        date: isNaN(d) ? '' : new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(d),
        summary: summary.length > 140 ? summary.slice(0, 140) + '…' : summary,
      };
    }).filter(Boolean).slice(0, 50);
    return Response.json({ items }, { headers: { 'Cache-Control': 'public, max-age=600' } });
  } catch (e) {
    return Response.json({ items: [], error: String(e.message || e) }, { status: 502 });
  }
};

export const config = { path: '/api/blog' };
