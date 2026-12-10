import React from 'react';
import { getShopSnapshot } from '@/lib/data-service';
import { MyShopListView } from '@/components/dashboard/MyShopListView';

export const dynamic = 'force-dynamic';

export default async function MyListPage() {
  const snapshot = await getShopSnapshot();

  return (
    <MyShopListView
      initialCurrentItems={snapshot.currentItems}
      initialBuyList={snapshot.buyList}
    />
  );
}
