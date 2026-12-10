import React from 'react';
import { getShopSnapshot } from '@/lib/data-service';
import { QuickBillingView } from '@/components/dashboard/QuickBillingView';

export const dynamic = 'force-dynamic';

export default async function BillingPage() {
  const snapshot = await getShopSnapshot();

  return (
    <QuickBillingView
      initialCurrentItems={snapshot.currentItems}
      initialBills={snapshot.salesBills}
      initialAlerts={snapshot.customerAlerts}
      initialKhataList={snapshot.khataList}
      initialTodaySalesInr={snapshot.todaySalesInr}
    />
  );
}
