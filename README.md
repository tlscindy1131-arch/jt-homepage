# jT영수학원 홈페이지

학부모용 학원 홈페이지입니다. Netlify 가 이 저장소의 `main` 을 그대로 올립니다(올리면 1~2분 뒤 반영).

- `index.html` — 홈페이지 화면 전부
- `img/` — 사진
- `js/notices.js` — 공지사항(Supabase jt-notice 의 `site_notices` 표)과 '학원 이야기'(블로그) 불러오기
  · 공지는 **선생님 공지 앱(jt-notice)의 원장님 화면 > 홈페이지** 메뉴에서 씁니다.
- `netlify/functions/blog.mjs` — 네이버 블로그(happyjames43)에서 jT 영어학원(영어교실 이벤트 · 영어교실 교재 포함) · jT 수학학원 글을 가져옴 (`/api/blog`)
- `netlify/functions/keepalive.mjs` — 3일마다 Supabase 를 한 번 읽어 무료 프로젝트가 멈추지 않게 함
- 지금은 검색에 안 나오게 `index.html` 에 `noindex` 가 들어 있습니다. 정식으로 열 때 빼세요.
