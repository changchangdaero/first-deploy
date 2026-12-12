// 프로젝트 상세 페이지 문구: 섹션 제목과 이동 링크 이름을 관리합니다.
// (메인의 Engineering 문구는 src/data/site.ts에 있습니다.)

export const engineeringSections = {
  projectDetail: {
    back: '프로젝트',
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
