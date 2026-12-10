import React from 'react';
import { getShopSnapshot } from '@/lib/data-service';
import { ReportsOperationsView } from '@/components/dashboard/ReportsOperationsView';

export const dynamic = 'force-dynamic';

export default async function ReportsPage() {
  const snapshot = await getShopSnapshot();

  return (
    <ReportsOperationsView
      initialBills={snapshot.salesBills}
      initialKhataList={snapshot.khataList}
      initialDailySeries={snapshot.dailySeries}
      initialTopItems={snapshot.topSellingItems}
      initialCashDrawer={snapshot.cashDrawer}
      initialMonthlyBreakdown={snapshot.monthlyBreakdown}
    />
  );
}
