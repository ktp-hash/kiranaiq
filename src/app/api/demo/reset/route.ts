import { NextResponse } from 'next/server';
import { resetDemoStore } from '@/lib/data-service';

export const dynamic = 'force-dynamic';

export async function POST() {
  const snapshot = await resetDemoStore();
  return NextResponse.json({
    ok: true,
    profile: snapshot.profile,
    counts: {
      currentItems: snapshot.currentItems.length,
      buyList: snapshot.buyList.length,
      salesBills: snapshot.salesBills.length,
      khataList: snapshot.khataList.length,
    },
  });
}
