// 사이트 껍데기: 글꼴(Pretendard + Geist Mono), 전역 CSS, 검색·공유용 정보를 모든 페이지에 씌웁니다.
// 머리줄·연락처는 페이지마다 다르게 쓰여서 각 페이지가 직접 넣습니다.
import type { Metadata, Viewport } from 'next';

import './globals.css';

// 공유 이미지 주소의 기준: 직접 정한 주소 → Vercel 실제 주소 → 내 컴퓨터
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
const DESCRIPTION = 'DevOps와 AI를 공부하고, 시와 산문을 씁니다.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: '유창민',
    template: '%s · 유창민',
  },
  description: DESCRIPTION,
  openGraph: {
    title: '유창민',
    description: DESCRIPTION,
    siteName: 'Changmin.dev',
    locale: 'ko_KR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '유창민',
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0b0b0b',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* 글꼴: Pretendard(본문·제목) + Geist Mono(라벨·터미널). 3D 화면의 코드 글씨도 Geist Mono 이름으로 그림 */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- App Router의 루트 레이아웃이라 모든 페이지에 적용됨 */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
