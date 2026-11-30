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
    items: [
      {
        title: '한국창업학회 추계학술대회 학생창업 창업아이디어 경진대회',
        prize: '대상',
        organizer: '사단법인 한국창업학회',
        date: '2026-11',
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
