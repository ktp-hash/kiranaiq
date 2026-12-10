import React from 'react';
import { getShopSnapshot } from '@/lib/data-service';
import { SahayakAssistantView } from '@/components/dashboard/SahayakAssistantView';
import type { SahayakAdviceResponse } from '@/types/kiranaiq';

export const dynamic = 'force-dynamic';

export default async function AssistantPage() {
  const snapshot = await getShopSnapshot();
  const topTrend =
    snapshot.trends.find((t) => t.pincode === snapshot.profile.pincode) ??
    snapshot.trends[0];

  const initialAdvice: SahayakAdviceResponse = {
    recommendationTitle: `Try 1 Small Carton Next: ${topTrend.name_en}`,
    directAnswer: `Because your shop currently carries ${snapshot.currentItems.length} starter items, bringing just 1 trial carton of ${topTrend.name_en} is a low-risk way to capture ${topTrend.source_platform} area demand in ${snapshot.profile.pincode}.`,
    recommendedTrendId: topTrend.id,
    recommendedProductName: topTrend.name_en,
    cartonCostInr: topTrend.carton_cost_inr,
    expectedRevenueInr: topTrend.expected_revenue_inr,
    expectedProfitInr: topTrend.expected_profit_inr,
    marginPct: topTrend.margin_pct,
    whyTrending: [
      `${topTrend.app_signal_badge_en} (${topTrend.demand_range_label} directional demand)`,
      topTrend.why_trending_en,
      `1 carton (${topTrend.carton_units} ${topTrend.unit_label}) costs ₹${topTrend.carton_cost_inr} wholesale and sells for ₹${topTrend.expected_revenue_inr} (+₹${topTrend.expected_profit_inr} profit).`,
    ],
    dataSources: topTrend.data_sources,
    disclaimer:
      'Directional estimate based on public 10-minute app trends, weather, and festival signals — not a guarantee of sales.',
  };

  return (
    <SahayakAssistantView
      pincode={snapshot.profile.pincode}
      initialAdvice={initialAdvice}
    />
  );
}
