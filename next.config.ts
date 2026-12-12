// Next.js 사이트 설정: 이미지 처리, 예전 주소 리다이렉트, '운영 중'에 보이는 배포 정보를 관리합니다.
import { execSync } from 'node:child_process';

import type { NextConfig } from 'next';

// 마지막 배포: 빌드한 시각(한국 시간)과 커밋. Vercel에서는 환경변수, 내 컴퓨터에서는 git에서 읽습니다.
function commitSha() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
}

const nextConfig: NextConfig = {
  devIndicators: {
    position: 'bottom-right',
  },
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
    NEXT_PUBLIC_COMMIT: commitSha(),
  },
  // 이미지 존재 확인(lib/public-file.ts)이 서버에서 public 폴더를 읽을 수 있도록 배포 번들에 포함합니다.
  outputFileTracingIncludes: {
    '/engineering/**': ['./public/**/*'],
  },
  // 예전 주소: 한 페이지로 합쳐진 메인의 해당 갈래로 보냅니다.
  async redirects() {
    return [
      { source: '/engineering', destination: '/#engineering', permanent: false },
      { source: '/literature', destination: '/#literature', permanent: false },
      { source: '/about', destination: '/', permanent: false },
      { source: '/archive', destination: '/', permanent: false },
      { source: '/archive/:path*', destination: '/', permanent: false },
      { source: '/projects', destination: '/#engineering', permanent: false },
      { source: '/writing', destination: '/#literature', permanent: false },
      { source: '/contact', destination: '/#contact', permanent: false },
    ];
  },
};

export default nextConfig;
