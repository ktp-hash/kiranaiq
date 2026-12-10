export type Locale = 'en' | 'hi' | 'kn';

export type PincodeCode = '585401' | '560001' | '400001';

export type TrendWindow = 'today' | 'week' | 'festival';

export type TrendCategory =
  | 'Milk & Dairy'
  | 'Biscuits & Snacks'
  | 'Cold Drinks'
  | 'Daily Essentials';

export type QuickCommercePlatform = 'Blinkit' | 'Zepto' | 'Swiggy Instamart';

export type PaymentMode = 'cash' | 'upi' | 'khata';

export type PaymentStatus = 'paid' | 'khata_unpaid' | 'khata_settled';

export interface ShopProfile {
  id: string;
  shop_name: string;
  owner_name: string;
  mobile_or_email: string;
  pincode: PincodeCode;
  preferred_language: Locale;
  created_at: string;
}

export interface AreaTrendItem {
  id: string;
  sku: string;
  pincode: PincodeCode;
  time_window: TrendWindow;
  category: TrendCategory;
  name_en: string;
  name_hi: string;
  name_kn: string;
  source_platform: QuickCommercePlatform;
  app_signal_badge_en: string;
  app_signal_badge_hi: string;
  app_signal_badge_kn: string;
  search_growth_pct: number;
  demand_range_label: string;
  why_trending_en: string;
  why_trending_hi: string;
  why_trending_kn: string;
  data_sources: string[];
  carton_units: number;
  unit_label: string;
  carton_cost_inr: number;
  selling_price_per_unit_inr: number;
  expected_revenue_inr: number;
  expected_profit_inr: number;
  margin_pct: number;
  is_stockout_alert: boolean;
}

export interface ShopCurrentItem {
  id: string;
  name_en: string;
  name_hi: string;
  name_kn: string;
  category: TrendCategory;
  selling_price_inr: number;
  stock_qty: number;
  gst_pct: number;
  added_at: string;
}

export interface BuyListItem {
  id: string;
  trend_id: string;
  name_en: string;
  name_hi: string;
  name_kn: string;
  category: TrendCategory;
  cartons_qty: number;
  carton_units: number;
  carton_cost_inr: number;
  expected_revenue_inr: number;
  expected_profit_inr: number;
  added_at: string;
}

export interface QuickBillLine {
  item_id: string;
  name_en: string;
  name_hi: string;
  name_kn: string;
  qty: number;
  unit_price: number;
  gst_pct: number;
  line_total: number;
}

export interface LowStockTrigger {
  item_id: string;
  name_en: string;
  name_hi: string;
  name_kn: string;
  remaining_qty: number;
}

export interface QuickBillRecord {
  id: string;
  invoice_no: string;
  customer_name: string;
  customer_phone: string;
  source?: 'counter' | 'voice';
  is_gst_invoice: boolean;
  payment_mode: PaymentMode;
  payment_status: PaymentStatus;
  khata_customer_id?: string;
  items: QuickBillLine[];
  subtotal_inr: number;
  gst_inr: number;
  grand_total_inr: number;
  estimated_profit_inr: number;
  low_stock_alerts: LowStockTrigger[];
  created_at: string;
}

export interface KhataItemLine {
  bill_id: string;
  invoice_no: string;
  date_label: string;
  product_summary: string;
  amount_inr: number;
}

export interface KhataEntry {
  id: string;
  customer_name: string;
  phone: string;
  due_inr: number;
  threshold_inr: number;
  threshold_reached: boolean;
  note_en: string;
  note_hi: string;
  note_kn: string;
  status: 'due' | 'paid';
  reminder_sent: boolean;
  items: KhataItemLine[];
  updated_at: string;
}

export interface ParsedVoiceSale {
  isSaleIntent: boolean;
  product_name: string;
  matched_item_id?: string;
  total_amount_inr: number;
  quantity: number;
  sale_date: string;
  payment_mode: 'cash' | 'khata';
  customer_name?: string;
  khata_customer_id?: string;
  confidence: 'high' | 'medium';
}

export interface RecordedVoiceSaleResult {
  bill: QuickBillRecord;
  parsed: ParsedVoiceSale;
  deductedFromInventory: boolean;
  remainingStock?: number;
  khataEntry?: KhataEntry;
  thresholdTriggered?: boolean;
  confirmationSpeech: string;
}

export interface CustomerAlertLog {
  id: string;
  alert_type: 'restock_broadcast' | 'bill_receipt' | 'khata_reminder';
  customer_target: string;
  locale: Locale;
  message: string;
  status: 'Delivered';
  created_at: string;
}

export interface DailyReportPoint {
  day_label: string;
  revenue_inr: number;
  profit_inr: number;
}

export interface MonthlyProfitBreakdown {
  total_monthly_sales_inr: number;
  realized_profit_inr: number;
  pending_khata_profit_inr: number;
}

export interface AgentTask {
  id: string;
  tag: 'Auto-Detected' | 'Trend Radar' | 'Pending Approval';
  title_en: string;
  title_hi: string;
  title_kn: string;
  status: 'logged' | 'pending' | 'approved';
  action_type?:
    | 'restock_carton'
    | 'khata_reminder'
    | 'broadcast_stock'
    | 'khata_threshold_bill';
  target_id?: string;
  created_at: string;
}

export interface SahayakAdviceResponse {
  intentType?: 'advice' | 'voice_sale';
  recordedSale?: RecordedVoiceSaleResult;
  recommendationTitle: string;
  directAnswer: string;
  recommendedTrendId?: string;
  recommendedProductName: string;
  cartonCostInr: number;
  expectedRevenueInr: number;
  expectedProfitInr: number;
  marginPct: number;
  whyTrending: string[];
  dataSources: string[];
  disclaimer: string;
}
