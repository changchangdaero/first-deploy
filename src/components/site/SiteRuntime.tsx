'use client';
// 서버가 그린 마크업에 움직임을 붙이고, 페이지를 떠날 때 모두 정리합니다.
import { useEffect } from 'react';

import { startSite } from '@/lib/site/runtime';

type Props = {
  page: 'home' | 'detail';
  commits?: { sha: string; message: string }[];
  detailSlugs?: string[];
};

export default function SiteRuntime({ page, commits, detailSlugs }: Props) {
  useEffect(() => startSite({ page, commits, detailSlugs }), [page, commits, detailSlugs]);
  return null;
}
