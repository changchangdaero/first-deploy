// 방문자 통계 API: 메인 '운영 중'에 보이는 오늘/전체 방문, 현재 접속(최근 5분), 24시간 그래프를 제공합니다.
import { NextResponse } from 'next/server';
import { getVisitorPulse, getVisitorStats, recordVisitorObservation } from '@/lib/visitors';
import type { VisitorTrackingPayload } from '@/types/visitor';

// 매번 새 숫자: 빌드 때 한 번 찍어 두지 않음
export const dynamic = 'force-dynamic';

const fallbackStats = {
  today: 0,
  total: 0,
};

export async function GET() {
  try {
    const [stats, pulse] = await Promise.all([getVisitorStats(), getVisitorPulse()]);
    return NextResponse.json({ ...stats, ...pulse }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Visitors GET error:', error);
    return NextResponse.json({
      ...fallbackStats,
      error:
        error instanceof Error
          ? error.message
          : '방문자 통계를 불러오지 못했습니다.',
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as VisitorTrackingPayload;
    const visitorId = body.visitorId?.trim() ?? '';

    if (!visitorId) {
      return NextResponse.json(
        { error: 'visitorId가 필요합니다.' },
        { status: 400 }
      );
    }

    // 명확한 봇은 분석 로그에만 남기고 공개 방문자 카운트에서는 제외합니다.
    const stats = await recordVisitorObservation(request, { ...body, visitorId });
    const pulse = await getVisitorPulse().catch(() => null);
    return NextResponse.json(pulse ? { ...stats, ...pulse } : stats);
  } catch (error) {
    console.error('Visitors POST error:', error);
    return NextResponse.json({
      ...fallbackStats,
      error:
        error instanceof Error
          ? error.message
          : '방문 기록 저장 중 문제가 발생했습니다.',
    });
  }
}
