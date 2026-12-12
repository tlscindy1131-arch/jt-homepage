/* jT영수학원 홈페이지 — 공지사항(Supabase) · 학원 이야기(블로그)
   공지는 선생님 공지 앱(jt-notice)의 원장님 화면 > '홈페이지' 메뉴에서 씁니다.
   공지 내용은 Supabase jt-notice 프로젝트의 site_notices 표에서 불러옵니다.
   불러오지 못하면 페이지에 미리 들어 있는 공지가 그대로 보입니다. */
(() => {
const SB_URL = 'https://gtlkpotgkftpnfkikzvd.supabase.co';
const SB_KEY = 'sb_publishable_IBPXoCSBUzxvKTq8Ywwj1Q_O0riGp5l';
const BLOG_API = '/api/blog';           // netlify/functions/blog.mjs
const TEL = '031-205-0232';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Seoul', year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date());
const imgURL = p => /^https?:/.test(p) ? p : p;   // 'img/..' 같은 사이트 안 파일 또는 Supabase 사진 주소

/* ---------- 스타일 ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
.ntabs{display:flex;gap:6px;border-bottom:2px solid #0f3080;margin-bottom:22px}
.ntabs button{padding:12px 26px;border-radius:12px 12px 0 0;font-weight:800;font-size:17px;color:#0f3080;background:#eef2fa}
.ntabs button[aria-selected=true]{background:#0f3080;color:#fff}
#story details{background:#fff;border:1px solid #dde1ea;border-radius:12px;margin-bottom:10px}
#story summary{display:flex;gap:12px;align-items:center;padding:16px 20px;cursor:pointer;font-weight:700;list-style:none}
#story summary::-webkit-details-marker{display:none}
#story summary .cat{flex:none;font-size:12px;font-weight:800;color:#0f3080;background:#e6ecf8;border-radius:99px;padding:3px 10px}
#story summary .t{flex:1;min-width:0}
#story summary time{flex:none;font-size:13px;color:#777;min-width:0;text-align:right}
#story details>div{padding:0 20px 20px;border-top:1px dashed #ccd}
#story details>div p{margin:14px 0}
#story .sample{font-size:13px;color:#888;margin:0 0 14px}
#story .empty{text-align:center;padding:30px;color:#666}
@media(max-width:600px){#story summary{flex-wrap:wrap;gap:6px 10px}#story summary time{width:100%;text-align:left}}
.track a:not(.more){width:min-content}
.pager{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin:22px 0 6px}
.pager button{min-width:38px;height:38px;padding:0 10px;border-radius:10px;border:1px solid #d5dbe8;background:#fff;color:#333;font-weight:700;font-size:15px}
.pager button[aria-current=page]{background:#0f3080;border-color:#0f3080;color:#fff}
.pager button:disabled{opacity:.35;cursor:default}
#story .more-btn{display:block;margin:16px auto 0;padding:12px 34px;border-radius:99px;border:1px solid #0f3080;background:#fff;color:#0f3080;font-weight:800;font-size:15px}
</style>`);

/* ---------- 사진 크게 보기 (새로 만든 칸) ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-dz]'); if (!a) return;
  e.preventDefault();
  const big = $('#big'), photo = $('#photo');
  big.onload = () => photo.classList.toggle('portrait', big.naturalHeight >= big.naturalWidth);
  big.src = a.dataset.dz; big.alt = a.querySelector('img')?.alt || '공지 사진';
  photo.showModal(); photo.scrollTop = 0;
});

/* ---------- 공지 그리기 ---------- */
const attIcon = '<svg class="att" viewBox="0 0 24 24" role="img" aria-label="사진 첨부"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/></svg>';

function bodyHTML(text) {
  const out = []; let list = [];
  const flush = () => { if (list.length) { out.push('<ul class="blist">' + list.map(l => `<li>${esc(l)}</li>`).join('') + '</ul>'); list = []; } };
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.trim();
    if (/^[-•·]\s*/.test(line) && line.length > 1) list.push(line.replace(/^[-•·]\s*/, ''));
    else { flush(); if (line) out.push(`<p>${esc(line)}</p>`); }
  }
  flush(); return out.join('');
}

function render(notices) {
  const content = $('#subview .content'); if (!content) return;
  const list = [...notices].sort((a, b) => b.created_at.localeCompare(a.created_at));

  // 1) 공지 글 화면
  $$('article[data-page^="notice-"]').forEach(a => a.remove());
  content.insertAdjacentHTML('beforeend', list.map(n => {
    const imgs = (n.images || []).map((p, i) => `<a href="#notice-${esc(n.slug)}" data-dz="${esc(imgURL(p))}"${i ? ' style="display:block;margin-top:14px"' : ''}><img src="${esc(imgURL(p))}" alt="${esc(n.title)} 사진 ${i + 1}" loading="lazy" onload="if(this.naturalHeight>this.naturalWidth*1.3)this.closest('figure').classList.add('tall')"></a>`).join('');
    return `<article data-page="notice-${esc(n.slug)}" hidden><div class="post"><h3>${esc(n.title)}</h3>${bodyHTML(n.body)}${imgs ? `<figure class="post-img">${imgs}<figcaption>사진을 누르면 크게 보입니다.</figcaption></figure>` : ''}<p class="call">문의 <a href="tel:${TEL}">${TEL}</a></p><a class="btn" href="#notice">목록으로</a></div></article>`;
  }).join(''));

  // 2) 공지사항 목록
  const tb = $('article[data-page="notice"] table tbody');
  if (tb) { tb.innerHTML = list.map((n, i) => `<tr><td>${list.length - i}</td><td class="l"><a href="#notice-${esc(n.slug)}">${esc(n.title)}</a>${(n.images || []).length ? attIcon : ''}</td><td>jT영수학원</td></tr>`).join(''); window.__noticePage && window.__noticePage(1); }

  // 3) 첫 화면 공지사항: 오늘 이후 일정 3개, 없으면 최근 공지 3개
  const t = today();
  const up = list.filter(n => n.event_date && (n.event_end || n.event_date) >= t).sort((a, b) => a.event_date.localeCompare(b.event_date)).slice(0, 3);
  const ul = $('#news .board ul');
  if (ul) ul.innerHTML = up.length
    ? up.map(n => { const [, m, d] = n.event_date.split('-'); return `<li><time datetime="${n.event_date}"><b>${d}</b>${+m}월</time><div><h3><a href="#notice-${esc(n.slug)}">${esc(n.title)}</a></h3>${n.summary ? `<p>${esc(n.summary)}</p>` : ''}</div></li>`; }).join('')
    : list.slice(0, 3).map(n => `<li class="recent"><div><h3><a href="#notice-${esc(n.slug)}">${esc(n.title)}</a></h3></div></li>`).join('');

  // 4) 안내문 바로가기: 사진 있는 공지 최근 5개
  const tr = $('#flyers .track');
  if (tr) {
    const fl = list.filter(n => n.show_in_flyers && (n.images || []).length).slice(0, 5);
    const more = tr.querySelector('a.more');
    tr.innerHTML = fl.map(n => `<a href="#notice-${esc(n.slug)}"><img src="${esc(imgURL(n.images[0]))}" alt="${esc(n.title)}" draggable="false"><b>${esc(n.title)} +</b></a>`).join('');
    if (more) tr.appendChild(more);
  }

  // 지금 공지 글을 보고 있었다면 다시 그리기
  if (location.hash.startsWith('#notice-') && typeof route === 'function') route();
}

/* ---------- 공지 불러오기 ---------- */
let notices = null;
async function loadNotices() {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/site_notices?select=*&order=created_at.desc`, {headers: {apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`}});
    if (!r.ok) throw new Error(r.status);
    notices = await r.json(); render(notices); return notices;
  } catch (e) { console.warn('공지를 불러오지 못해 페이지에 있는 공지를 보여 줍니다.', e); return null; }
}

/* ---------- 공지 / 학원 이야기 탭 ---------- */
const nArt = $('article[data-page="notice"]');
if (nArt) {
  nArt.insertAdjacentHTML('afterbegin', `<div class="ntabs" role="tablist"><button type="button" role="tab" data-nt="notice" aria-selected="true">공지</button><button type="button" role="tab" data-nt="story" aria-selected="false">학원 이야기</button></div>`);
  nArt.insertAdjacentHTML('beforeend', `<div id="story" hidden></div>`);
  const parts = [$('.search', nArt), $('table', nArt), $('#none', nArt)];
  const story = $('#story', nArt);
  const show = k => {
    $$('[data-nt]', nArt).forEach(b => b.setAttribute('aria-selected', b.dataset.nt === k));
    parts.forEach(p => p && (p.style.display = k === 'notice' ? '' : 'none'));
    story.hidden = k !== 'story';
    if (k === 'story') loadStory();
  };
  $$('[data-nt]', nArt).forEach(b => b.onclick = () => show(b.dataset.nt));
  addEventListener('hashchange', () => { if (location.hash === '#notice') show('notice'); });
  // 제목 검색: 공지 목록 안에서만
  const q = $('#q'), none = $('#none');
  // 공지 5개씩, 아래 번호로 넘기기 (검색하면 찾은 것 안에서 5개씩)
  const PER = 5;
  const table = $('table', nArt);
  table.insertAdjacentHTML('afterend', '<nav class="pager" aria-label="공지 페이지"></nav>');
  const pager = $('.pager', nArt); parts.push(pager);
  const goPage = page => {
    const word = q ? q.value.trim() : '';
    const rows = $$('tbody tr', table), hit = rows.filter(r => !word || r.cells[1].textContent.includes(word));
    const pages = Math.max(1, Math.ceil(hit.length / PER)); page = Math.min(Math.max(1, page), pages);
    rows.forEach(r => r.hidden = true);
    hit.slice((page - 1) * PER, page * PER).forEach(r => r.hidden = false);
    if (none) none.hidden = hit.length > 0;
    if (pages < 2) { pager.innerHTML = ''; return; }
    let h = `<button type="button" data-pg="${page - 1}" aria-label="이전 페이지"${page === 1 ? ' disabled' : ''}>‹</button>`;
    for (let i = 1; i <= pages; i++) h += `<button type="button" data-pg="${i}"${i === page ? ' aria-current="page"' : ''}>${i}</button>`;
    h += `<button type="button" data-pg="${page + 1}" aria-label="다음 페이지"${page === pages ? ' disabled' : ''}>›</button>`;
    pager.innerHTML = h;
  };
  pager.onclick = e => { const b = e.target.closest('[data-pg]'); if (!b || b.disabled) return; goPage(+b.dataset.pg); table.scrollIntoView({block: 'nearest'}); };
  window.__noticePage = goPage; goPage(1);
  if (q) q.oninput = () => goPage(1);
}

const SAMPLE_STORY = [
  {category:'jT 영어학원', title:'(예시) 겨울방학 Word Challenge 시상식', date:'2026-12-10', summary:'방학 동안 매일 단어 시험을 이어 온 친구들의 시상식 이야기입니다. 실제 사이트에서는 블로그 글의 앞부분이 여기에 요약되어 나옵니다.', link:'https://blog.naver.com/happyjames43'},
  {category:'jT 수학학원', title:'(예시) 중2 기말고사 대비 자체 교재 수업', date:'2026-12-05', summary:'학교별 기출을 분석해 만든 자체 교재로 진행한 기말고사 대비 수업 모습입니다.', link:'https://blog.naver.com/happyjames43'},
  {category:'jT 영어학원', title:'(예시) Story Telling Day 발표 영상', date:'2026-11-28', summary:'분기마다 진행하는 Story Telling Day, 이번에는 초등부 친구들의 발표를 영상으로 담았습니다.', link:'https://blog.naver.com/happyjames43'}
];
let storyLoaded = false;
async function loadStory() {
  if (storyLoaded) return; storyLoaded = true;
  const box = $('#story'); box.innerHTML = '<p class="empty">불러오는 중…</p>';
  let items, sample = false;
  try {
    const r = await fetch(BLOG_API); if (!r.ok) throw new Error(r.status);
    items = (await r.json()).items;
  } catch (e) {
    // 시안(미리보기) 화면에서는 예시 글, 실제 홈페이지에서는 블로그 바로가기 안내
    if (/claude|localhost|^file:/.test(location.href)) { items = SAMPLE_STORY; sample = true; }
    else { box.innerHTML = '<p class="empty">블로그 글을 잠시 불러오지 못했어요. <a class="btn" href="https://blog.naver.com/happyjames43" target="_blank" rel="noopener">블로그에서 보기 ↗</a></p>'; return; }
  }
  if (!items || !items.length) { box.innerHTML = '<p class="empty">아직 올라온 이야기가 없습니다.</p>'; return; }
  box.innerHTML = (sample ? '<p class="sample">※ 시안 화면이라 예시 글이 보입니다. 홈페이지를 올리면 블로그의 jT 영어학원·jT 수학학원 글이 자동으로 나옵니다.</p>' : '') +
    items.map((it, i) => `<details${i >= 5 ? ' hidden' : ''}><summary><span class="cat">${esc(it.category)}</span><span class="t">${esc(it.title)}</span><time>${esc((it.date || '').replace(/-/g, '.'))}</time></summary><div><p>${esc(it.summary)}</p><a class="btn" href="${esc(it.link)}" target="_blank" rel="noopener">블로그에서 보기 ↗</a></div></details>`).join('') +
    (items.length > 5 ? '<button type="button" class="more-btn">더보기 +</button>' : '');
  const more = $('.more-btn', box);
  if (more) more.onclick = () => { $$('details[hidden]', box).slice(0, 5).forEach(d => d.hidden = false); if (!$('details[hidden]', box)) more.remove(); };
}

loadNotices();
})();
