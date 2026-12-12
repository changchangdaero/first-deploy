// 관리자 화면 껍데기: 공개 사이트와 디자인을 나눠, 예전 관리자 스타일을 관리자 주소에서만 불러옵니다.
// 배포에서는 middleware가 이 주소 전체를 404로 막습니다(ADMIN_ENABLED가 켜진 곳에서만 열림).
import type { Metadata } from 'next';

import './admin.css';

export const metadata: Metadata = {
  title: '관리자',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-shell" data-theme="light">{children}</div>;
}
