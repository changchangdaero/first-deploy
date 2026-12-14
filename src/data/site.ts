// 사이트 내용: 첫 화면, Engineering·Literature 본문, 터미널이 모두 이 파일 하나를 읽습니다.
// 문구를 바꿀 때는 여기만 고치면 화면과 터미널이 함께 바뀝니다.

export const MAIL = 'changchangdaero@naver.com';
export const GITHUB_USER = 'changchangdaero';
export const GITHUB_REPO = 'changchangdaero/first-deploy';

export const LINKS = {
  github: `https://github.com/${GITHUB_USER}`,
  brunch: 'https://brunch.co.kr/@changchangdaero',
  instagram: 'https://www.instagram.com/chang_y.u/',
  mail: `mailto:${MAIL}`,
};

export const ENG = {
  statement: 'DevOps와 AI를 공부하고 있습니다.',
  // 한 줄이 넘칠 때 함께 넘어갈 덩어리는 nowrap으로 묶습니다.
  facts: [
    { text: '명지대학교 정보통신공학 & ', keep: '인공지능·ICT융합전공' },
    { text: '명지대학교 AI 학술동아리 ORCA 1기 부원' },
    { text: 'LG CNS AM INSPIRE CAMP 3기 DevOps 과정 수료' },
    { text: 'Comento Linux 운영 직무 부트캠프 수료' },
  ],
};

export type SiteProject = {
  slug: string;
  title: string;
  short: string; // 카드 아래 이름 목록
  category: string;
  preview: string; // 카드 그림 설명
  image: string; // 카드 사진 (public/projects/<slug>/ 안의 실제 사진)
  fit?: 'contain'; // 잘리면 안 되는 그림(도표·구조도)은 contain, 기본은 칸을 꽉 채움
  status: string; // 완료된 프로젝트의 오른쪽 표기(연도 등)
  wip?: boolean;
  summary: string;
  stack: string;
};

export const PROJECTS: SiteProject[] = [
  { slug: 'alertlens', title: 'AlertLens', short: 'AlertLens', category: 'Observability', preview: '아키텍처', image: '/projects/alertlens/architecture.svg', fit: 'contain', status: '진행 중', wip: true, summary: 'Prometheus 알림 라벨이 조용히 깨진 위치를 찾고, 알림 그룹화에 주는 영향을 수치로 보여주는 진단 도구', stack: 'Prometheus · Alertmanager · Python · pint · Docker Compose' },
  { slug: 'wafer-defect', title: 'WM-811K 웨이퍼 결함 분류', short: 'WM-811K', category: 'AI', preview: '클래스 분포', image: '/projects/wafer-defect/class-distribution.png', fit: 'contain', status: '2026', summary: '분류 난이도와 희소성에 따라 클래스별 증강량을 다르게 배분해 결함 Recall을 높인 프로젝트', stack: 'Python · PyTorch · MobileNetV2' },
  { slug: 'hami', title: '햄이 (Hami)', short: '햄이', category: 'Desktop', preview: '앱 화면', image: '/projects/hami/thumbnail.png', status: '진행 중', wip: true, summary: '자연어로 대화하며 일정을 관리하는 데스크톱 펫 앱', stack: 'Electron · React · TypeScript · Gemini API' },
  { slug: 'sentistock', title: 'SentiStock', short: 'SentiStock', category: 'Web', preview: '앱 화면', image: '/projects/sentistock/app-mockup.jpg', status: '2026', summary: '뉴스 감성 분석 기반 주식 투자 판단 보조 플랫폼 · LG CNS 최종 프로젝트 우수상', stack: 'TypeScript · Next.js' },
  { slug: 'jenkins-ci', title: 'Jenkins 기반 CI/CD 파이프라인', short: 'Jenkins CI/CD', category: 'CI/CD', preview: '파이프라인 구조', image: '/projects/jenkins-ci/dockerhub-tags.png', status: '2025', summary: '이미지 빌드, Docker Hub push, Docker Compose 배포까지 파이프라인 스크립트로 자동화', stack: 'AWS EC2 · Jenkins · Docker · Docker Compose' },
  { slug: '3tier-monitoring', title: '3-tier 인프라 구축 및 모니터링', short: '3-tier 인프라', category: 'Infra', preview: 'Grafana 대시보드', image: '/projects/3tier-monitoring/grafana-dashboard.png', status: '완료', summary: 'VM 4대로 3-tier 웹 서비스를 구축하고 서버 자원 모니터링 환경까지 구성', stack: 'VMware · RHEL9 · Nginx · PostgreSQL · Prometheus · Grafana' },
];

// 기술 배지: [아이콘 키, 이름, 브랜드 색, 브랜드 색 위 글자색]
export const STACK: [string, [string, string, string, string?][]][] = [
  ['Infra', [['linux', 'Linux', '#FCC624', '#111'], ['docker', 'Docker', '#2496ED'], ['aws', 'AWS', '#232F3E'], ['terraform', 'Terraform', '#844FBA']]],
  ['CI/CD', [['jenkins', 'Jenkins', '#D24939'], ['git', 'Git', '#F05032']]],
  ['Monitoring', [['prometheus', 'Prometheus', '#E6522C'], ['grafana', 'Grafana', '#F46800']]],
  ['AI · Data', [['python', 'Python', '#3776AB'], ['pytorch', 'PyTorch', '#EE4C2C'], ['sql', 'SQL', '#4479A1']]],
];

// 수상: 오래된 순
export const AWARDS = [
  { date: '2026.01', title: 'LG CNS AM INSPIRE CAMP 최종 팀프로젝트', prize: '우수상', desc: 'SentiStock: 투자 시장을 읽고 감정으로 타이밍을 포착하는 감정 기반 투자 인사이트' },
  { date: '2026.11', title: '한국창업학회 창업아이디어 경진대회', prize: '대상', desc: '공유 PM 배터리 교환을 운영사 공동으로 처리하는 B2B 모델 B-POOL 제안' },
  { date: '2026.11', title: '한국정보기술학회 대학생논문 경진대회', prize: '동상', desc: '배송차량 옥외광고 기획을 위한 공공데이터 기반 후보지역 선정 알고리즘 : 최소최대 후회 기준의 적용' },
  { date: '2026.12', title: '한국전기학회 부산지회 캡스톤디자인 경진대회', prize: '장려상', desc: 'AlertLens: 전력설비 원격 감시 환경에서 설정 변경에 따른 경보 누락·오전달 검출 소프트웨어 도구' },
];

export const LIT = {
  statement: '주로 시와 산문을 씁니다.',
  // 줄마다 한 덩어리. keep은 줄 안에서 넘어가지 않게 묶음
  facts: [
    { text: '교보문고 시·에세이 분야 주간베스트 도서 ', keep: '[사랑과 타박상] 저자' },
    { text: '한국예술인복지재단 신진예술인' },
    { text: '브런치스토리 작가' },
    { text: '주머니시 작가' },
  ] as { text?: string; keep?: string }[],
};

export const BOOKS = [
  { title: '사랑과 타박상', meta: '에세이 · 저서 · 포레스트웨일', short: '에세이 · 저서 · 포레스트웨일', cover: '/site/book-love.jpg', href: 'https://product.kyobobook.co.kr/detail/S000214415930', own: true },
  { title: '휘어진 숲길을 오래도록 걸었다', meta: '시 · 공저 · 〈청춘의 미학〉 수록', short: '시 · 공저', cover: '/site/book-forest.jpg', href: 'https://product.kyobobook.co.kr/detail/S000203156852' },
  { title: '파도시집선 014 〈새벽〉', meta: '시 · 공저 · 〈해야 할 일〉 수록', short: '시 · 공저', cover: '/site/book-013.jpg', href: 'https://product.kyobobook.co.kr/detail/S000211708914' },
];

// poster: 줄에 숨겨 두었다가 볼 때만 꺼내는 포스터(데스크톱은 마우스를 올리면, 모바일은 누르면). w·h는 파일의 실제 크기
export const ACTIVITIES = [
  { year: '2025', text: '딥앤와이드 출판사 서포터즈 9기', poster: { src: '/site/poster-deepwide.jpg', w: 600, h: 598 } },
  { year: '2024', text: '복합문화공간 빈칸 〈낮과 밤〉 글 전시', poster: { src: '/site/poster-binkan.jpg', w: 600, h: 751 } },
  { year: '2024', text: '인디펍 독립출판 서포터즈', poster: { src: '/site/poster-indiepub.jpg', w: 600, h: 848 } },
];
