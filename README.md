# 마인드 브레스 컴퍼니 브랜드 사이트

정적 HTML 3페이지. 서버 없이 GitHub Pages에 올립니다.

- `index.html` 홈
- `about.html` 소개 (이름의 뜻, 시작 이야기, 지키는 것, 강사, 출강 이력)
- `business.html` 기업·기관 교육 (시그니처, 라인업 5개, 만족도, 진행 방식, 후기, 문의)
- `style.css` 공통 스타일. 색과 글꼴 토큰은 맨 위 `:root`
- `img/` 강사가 보낸 사진을 자르고 줄인 것. 원본은 구글 드라이브 "마인드브레스컴퍼니_자료"

## 아직 비어 있는 것

- 문의 창구: 이메일 주소가 정해지면 `business.html`의 `#contact` 섹션 버튼과 푸터를 바꿉니다. 지금은 인스타그램 메시지로 연결.
- 기관명: 공개 허가 전이라 기관 유형으로만 적었습니다. 허가가 오면 홈 Clients 문단과 소개 이력 표를 실제 기관명으로 바꿉니다.
- 자격 목록의 "요가 지도자 과정 수료 (2017)"는 수료증 확인 전입니다.
- 검색 제외: 모든 페이지 `<meta name="robots" content="noindex">`를 공개 때 지웁니다.
- 스마트스토어: 메뉴 "신청·결제"는 `class.html#apply`로 갑니다. 스토어가 열리면 그 섹션의 `#store-link` 버튼 href를 상품 주소로 바꾸고 "(오픈 준비 중)"을 지웁니다. 프로그램마다 상품이 다르면 라인업 각 줄에 버튼을 추가합니다.
- 채널: 푸터에 인스타그램과 네이버 블로그(blog.naver.com/mindhug_love) 링크가 있습니다.

## 로컬 미리보기

```
npx -y serve -l 5510 .
```

## 배포

1. github.com에서 저장소를 만들고(Public) 이 폴더를 푸시합니다.
2. Settings → Pages → Deploy from a branch, main / (root).

## 문의 폼 (앱스 스크립트)

문의 폼은 `business.html` 맨 아래 스크립트의 `FORM_ENDPOINT`로 보냅니다.

1. 구글 시트 "마인드브레스_문의접수"(드라이브 자료 폴더) → 확장 프로그램 → Apps Script
2. `apps-script/Code.gs` 내용을 붙여 넣고 `NOTIFY_TO` 확인
3. 배포 → 새 배포 → 웹 앱, 실행 사용자 "나", 액세스 "모든 사용자" → 권한 허용
4. 웹 앱 URL을 `FORM_ENDPOINT`에 넣고 푸시

`FORM_ENDPOINT`가 비어 있는 동안은 예전 사이트가 쓰던 Web3Forms 키로 강사 메일에 전달됩니다.
