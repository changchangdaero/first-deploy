// Engineering 섹션 문구: "/engineering" 페이지의 섹션 제목과 설명을 관리합니다.

export const engineeringSections = {
  meta: {
    title: 'Engineering',
    description: 'Changmin’s engineering work',
  },
  about: {
    eyebrow: 'ENGINEERING',
    title: 'About Me',
  },
  awards: {
    eyebrow: 'RECOGNITION',
    title: 'Awards',
    // 화면에서는 date 기준 오래된 순으로 자동 정렬됩니다(같은 날짜는 적힌 순서대로). date는 'YYYY-MM' 형식이고 YYYY.MM으로 보입니다.
    items: [
      {
        title: 'LG CNS AM INSPIRE CAMP 최종 팀프로젝트',
        prize: '우수상',
        date: '2026-01',
        description: 'SentiStock: 투자 시장을 읽고 감정으로 타이밍을 포착하는 감정 기반 투자 인사이트',
      },
      {
        title: '한국창업학회 창업아이디어 경진대회',
        prize: '대상',
        date: '2026-11',
        description: '공유 PM 배터리 교환을 운영사 공동으로 처리하는 B2B 모델 B-POOL 제안',
      },
      {
        title: '한국정보기술학회 대학생논문 경진대회',
        prize: '동상',
        date: '2026-11',
        description: '배송차량 옥외광고 기획을 위한 공공데이터 기반 후보지역 선정 알고리즘 : 최소최대 후회 기준의 적용',
      },
      {
        title: '한국전기학회 부산지회 캡스톤디자인 경진대회',
        prize: '장려상',
        date: '2026-12',
        description: 'AlertLens: 전력설비 원격 감시 환경에서 설정 변경에 따른 경보 누락·오전달 검출 소프트웨어 도구',
      },
    ],
  },
  techStack: {
    eyebrow: 'SKILLS',
    title: 'Tech Stack',
  },
  projects: {
    eyebrow: 'PROJECTS',
    title: "What I've Built",
    description: '인프라, AI, 앱 개발 등 직접 진행한 프로젝트입니다.',
  },
  projectDetail: {
    back: 'Projects',
    facts: { period: '기간', team: '인원', role: '내 역할' },
    stack: '기술 스택',
    techChoices: '기술 선택 이유',
    architecture: '아키텍처',
    contributions: '내가 한 일',
    teamContext: '팀 맥락',
    troubleshooting: '트러블슈팅',
    troubleshootingSteps: {
      symptom: '증상',
      cause: '원인',
      response: '대응',
      hypotheses: '원인 가설',
      solution: '해결',
      lesson: '배운 점',
    },
    decisions: '설계 결정',
    decisionSteps: { options: '선택지', decision: '결정', tradeoff: '근거와 한계' },
    expand: '펼쳐 보기',
    results: '결과',
    learnings: '배운 점',
    limitations: '한계',
    nextSteps: '다음 개선 과제',
    linkLabels: {
      github: 'GitHub',
      issue: '트러블슈팅 기록',
      dockerhub: 'Docker Hub',
      video: '시연 영상',
      slides: '발표 자료',
      demo: 'Demo',
    },
    previous: '이전 프로젝트',
    next: '다음 프로젝트',
  },
};
