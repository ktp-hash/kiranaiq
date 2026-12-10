import React from 'react';
import { getShopSnapshot } from '@/lib/data-service';
import { TrendRadarView } from '@/components/dashboard/TrendRadarView';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const snapshot = await getShopSnapshot();

  return (
    <TrendRadarView
      initialPincode={snapshot.profile.pincode}
      initialTrends={snapshot.trends}
      initialBuyList={snapshot.buyList}
      initialAgentTasks={snapshot.agentTasks}
    />
  );
}
