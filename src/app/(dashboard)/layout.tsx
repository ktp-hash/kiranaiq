import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { getShopSnapshot } from '@/lib/data-service';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const snapshot = await getShopSnapshot();
  return (
    <AppShell
      initialShopName={snapshot.profile.shop_name}
      initialPincode={snapshot.profile.pincode}
    >
      {children}
    </AppShell>
  );
}
