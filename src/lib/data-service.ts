import {
  DEMO_AREA_TRENDS,
  DEMO_INITIAL_AGENT_TASKS,
  DEMO_INITIAL_BILLS,
  DEMO_INITIAL_BUY_LIST,
  DEMO_INITIAL_CUSTOMER_ALERTS,
  DEMO_INITIAL_KHATA,
  DEMO_PAST_6_DAYS_SALES,
  DEMO_SHOP_PROFILE,
  DEMO_STARTER_ITEMS,
} from '@/lib/demo-seed-data';
import { formatINR } from '@/lib/formatters';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import type {
  AgentTask,
  AreaTrendItem,
  BuyListItem,
  CustomerAlertLog,
  DailyReportPoint,
  KhataEntry,
  Locale,
  LowStockTrigger,
  MonthlyProfitBreakdown,
  ParsedVoiceSale,
  PaymentMode,
  PaymentStatus,
  PincodeCode,
  QuickBillLine,
  QuickBillRecord,
  RecordedVoiceSaleResult,
  ShopCurrentItem,
  ShopProfile,
  TrendCategory,
} from '@/types/kiranaiq';

interface ShopStoreState {
  profile: ShopProfile;
  trends: AreaTrendItem[];
  currentItems: ShopCurrentItem[];
  buyList: BuyListItem[];
  salesBills: QuickBillRecord[];
  customerAlerts: CustomerAlertLog[];
  khataList: KhataEntry[];
  agentTasks: AgentTask[];
  khataCollectionsInr: number;
  billCounter: number;
}

declare global {
  var __kiranaiqShopStore: ShopStoreState | undefined;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function getShopStore(): ShopStoreState {
  if (!globalThis.__kiranaiqShopStore) {
    globalThis.__kiranaiqShopStore = {
      profile: clone(DEMO_SHOP_PROFILE),
      trends: clone(DEMO_AREA_TRENDS),
      currentItems: clone(DEMO_STARTER_ITEMS),
      buyList: clone(DEMO_INITIAL_BUY_LIST),
      salesBills: clone(DEMO_INITIAL_BILLS),
      customerAlerts: clone(DEMO_INITIAL_CUSTOMER_ALERTS),
      khataList: clone(DEMO_INITIAL_KHATA),
      agentTasks: clone(DEMO_INITIAL_AGENT_TASKS),
      khataCollectionsInr: 0,
      billCounter: 104,
    };
  }
  return globalThis.__kiranaiqShopStore;
}

export interface TopSellingItemRow {
  item_id: string;
  name_en: string;
  name_hi: string;
  name_kn: string;
  units_sold: number;
  revenue_inr: number;
  profit_inr: number;
  margin_pct: number;
}

export interface CashDrawerSummary {
  opening_cash_inr: number;
  cash_sales_inr: number;
  upi_sales_inr: number;
  khata_collections_inr: number;
  expected_closing_inr: number;
}

export interface ShopSnapshot {
  profile: ShopProfile;
  trends: AreaTrendItem[];
  currentItems: ShopCurrentItem[];
  buyList: BuyListItem[];
  salesBills: QuickBillRecord[];
  customerAlerts: CustomerAlertLog[];
  khataList: KhataEntry[];
  agentTasks: AgentTask[];
  dailySeries: DailyReportPoint[];
  topSellingItems: TopSellingItemRow[];
  cashDrawer: CashDrawerSummary;
  monthlyBreakdown: MonthlyProfitBreakdown;
  todaySalesInr: number;
  todayProfitInr: number;
  usingLiveSupabase: boolean;
}

const MONTH_BASELINE_SETTLED_SALES = 40920;
const MONTH_BASELINE_SETTLED_PROFIT = 8420;

function computeReportAggregates(store: ShopStoreState): {
  dailySeries: DailyReportPoint[];
  topSellingItems: TopSellingItemRow[];
  cashDrawer: CashDrawerSummary;
  monthlyBreakdown: MonthlyProfitBreakdown;
  todaySalesInr: number;
  todayProfitInr: number;
} {
  const paidOrTodayBills = store.salesBills.filter(
    (b) =>
      b.invoice_no === 'INV-103' ||
      b.invoice_no === 'INV-102' ||
      Number(b.invoice_no.replace('INV-', '')) >= 104
  );

  const todaySalesInr = paidOrTodayBills.reduce((s, b) => s + b.grand_total_inr, 0);
  const todayProfitInr = paidOrTodayBills.reduce((s, b) => s + b.estimated_profit_inr, 0);

  const dailySeries: DailyReportPoint[] = [
    ...clone(DEMO_PAST_6_DAYS_SALES),
    { day_label: 'Today', revenue_inr: todaySalesInr, profit_inr: todayProfitInr },
  ];

  const byItem = new Map<string, TopSellingItemRow>();
  for (const bill of store.salesBills) {
    for (const line of bill.items) {
      const existing = byItem.get(line.item_id) ?? {
        item_id: line.item_id,
        name_en: line.name_en,
        name_hi: line.name_hi,
        name_kn: line.name_kn,
        units_sold: 0,
        revenue_inr: 0,
        profit_inr: 0,
        margin_pct: 21,
      };
      existing.units_sold += line.qty;
      existing.revenue_inr += line.line_total;
      existing.profit_inr += Math.round(line.line_total * 0.21);
      existing.margin_pct =
        existing.revenue_inr > 0
          ? Number(((existing.profit_inr / existing.revenue_inr) * 100).toFixed(1))
          : 21;
      byItem.set(line.item_id, existing);
    }
  }

  const cashSales = store.salesBills
    .filter((b) => b.payment_mode === 'cash')
    .reduce((s, b) => s + b.grand_total_inr, 0);
  const upiSales = store.salesBills
    .filter((b) => b.payment_mode === 'upi')
    .reduce((s, b) => s + b.grand_total_inr, 0);

  const openingCash = 2000;
  const cashDrawer: CashDrawerSummary = {
    opening_cash_inr: openingCash,
    cash_sales_inr: cashSales,
    upi_sales_inr: upiSales,
    khata_collections_inr: store.khataCollectionsInr,
    expected_closing_inr:
      openingCash + cashSales + upiSales + store.khataCollectionsInr,
  };

  const allBillSales = store.salesBills.reduce((s, b) => s + b.grand_total_inr, 0);
  const realizedFromBills = store.salesBills
    .filter((b) => b.payment_status === 'paid' || b.payment_status === 'khata_settled')
    .reduce((s, b) => s + b.estimated_profit_inr, 0);
  const pendingFromBills = store.salesBills
    .filter((b) => b.payment_status === 'khata_unpaid')
    .reduce((s, b) => s + b.estimated_profit_inr, 0);

  const monthlyBreakdown: MonthlyProfitBreakdown = {
    total_monthly_sales_inr: MONTH_BASELINE_SETTLED_SALES + allBillSales,
    realized_profit_inr: MONTH_BASELINE_SETTLED_PROFIT + realizedFromBills,
    pending_khata_profit_inr: pendingFromBills,
  };

  return {
    dailySeries,
    topSellingItems: Array.from(byItem.values()).sort(
      (a, b) => b.revenue_inr - a.revenue_inr
    ),
    cashDrawer,
    monthlyBreakdown,
    todaySalesInr,
    todayProfitInr,
  };
}

export async function getShopSnapshot(): Promise<ShopSnapshot> {
  const store = getShopStore();
  const aggregates = computeReportAggregates(store);

  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const [{ data: trends }, { data: currentItems }, { data: buyList }] =
          await Promise.all([
            supabase.from('area_trends').select('*'),
            supabase.from('shop_current_items').select('*').order('added_at', { ascending: false }),
            supabase.from('buy_list_items').select('*').order('added_at', { ascending: false }),
          ]);

        if (trends && trends.length > 0) {
          return {
            profile: clone(store.profile),
            trends: trends as AreaTrendItem[],
            currentItems:
              currentItems && currentItems.length > 0
                ? (currentItems as ShopCurrentItem[]).map((c) => ({
                    ...c,
                    stock_qty: c.stock_qty ?? 10,
                    gst_pct: c.gst_pct ?? 5,
                  }))
                : clone(store.currentItems),
            buyList:
              buyList && buyList.length > 0
                ? (buyList as BuyListItem[])
                : clone(store.buyList),
            salesBills: clone(store.salesBills),
            customerAlerts: clone(store.customerAlerts),
            khataList: clone(store.khataList),
            agentTasks: clone(store.agentTasks),
            ...aggregates,
            usingLiveSupabase: true,
          };
        }
      }
    } catch {
      // Seamless fallback to Demo Store
    }
  }

  return {
    profile: clone(store.profile),
    trends: clone(store.trends),
    currentItems: clone(store.currentItems),
    buyList: clone(store.buyList),
    salesBills: clone(store.salesBills),
    customerAlerts: clone(store.customerAlerts),
    khataList: clone(store.khataList),
    agentTasks: clone(store.agentTasks),
    ...aggregates,
    usingLiveSupabase: false,
  };
}

function applyBillToKhata(
  store: ShopStoreState,
  params: {
    khataCustomerId?: string;
    customerName?: string;
    billId: string;
    invoiceNo: string;
    productSummary: string;
    amountInr: number;
  }
): { entry: KhataEntry; thresholdTriggered: boolean } {
  let entry = params.khataCustomerId
    ? store.khataList.find((k) => k.id === params.khataCustomerId)
    : undefined;

  if (!entry && params.customerName) {
    const cleanTarget = params.customerName.trim().toLowerCase();
    entry = store.khataList.find(
      (k) =>
        k.customer_name.toLowerCase() === cleanTarget ||
        k.customer_name.toLowerCase().includes(cleanTarget)
    );
  }

  if (!entry) {
    entry = {
      id: `khata-${Date.now()}`,
      customer_name: params.customerName?.trim() || 'Regular Khata Customer',
      phone: '+91 98450 00000',
      due_inr: 0,
      threshold_inr: 500,
      threshold_reached: false,
      note_en: 'Threshold Khata account (Pay at ₹500)',
      note_hi: 'थ्रेशोल्ड खाता (₹500 पर भुगतान)',
      note_kn: 'ಮಿತಿ ಖಾತಾ (₹500 ಕ್ಕೆ ಪಾವತಿ)',
      status: 'due',
      reminder_sent: false,
      items: [],
      updated_at: new Date().toISOString(),
    };
    store.khataList.unshift(entry);
  }

  const wasBelowThreshold = entry.due_inr < entry.threshold_inr;
  entry.due_inr += params.amountInr;
  entry.status = 'due';
  entry.reminder_sent = false;
  entry.threshold_reached = entry.due_inr >= entry.threshold_inr;
  entry.updated_at = new Date().toISOString();
  entry.items.push({
    bill_id: params.billId,
    invoice_no: params.invoiceNo,
    date_label: 'Today',
    product_summary: params.productSummary,
    amount_inr: params.amountInr,
  });

  const thresholdTriggered = entry.threshold_reached;

  if (thresholdTriggered && wasBelowThreshold) {
    const dueFormatted = formatINR(entry.due_inr);
    const limitFormatted = formatINR(entry.threshold_inr);
    store.agentTasks.unshift({
      id: `agent-threshold-${entry.id}-${Date.now()}`,
      tag: 'Pending Approval',
      title_en: `Threshold Reached: ${entry.customer_name}'s Khata is now ${dueFormatted} (Limit ${limitFormatted}). Send itemized bill & payment reminder?`,
      title_hi: `सीमा पूरी: ${entry.customer_name} का खाता अब ${dueFormatted} हो गया है (सीमा ${limitFormatted})। पूरा बिल और रिमाइंडर भेजें?`,
      title_kn: `ಮಿತಿ ತಲುಪಿದೆ: ${entry.customer_name} ಖಾತಾ ಈಗ ${dueFormatted} ಆಗಿದೆ (ಮಿತಿ ${limitFormatted}). ವಿವರವಾದ ಬಿಲ್ ಕಳುಹಿಸಬೇಕೇ?`,
      status: 'pending',
      action_type: 'khata_threshold_bill',
      target_id: entry.id,
      created_at: new Date().toISOString(),
    });
  }

  return { entry, thresholdTriggered };
}

export async function resetDemoStore(): Promise<ShopSnapshot> {
  globalThis.__kiranaiqShopStore = undefined;
  return getShopSnapshot();
}

export async function setActivePincode(pincode: PincodeCode): Promise<ShopProfile> {
  const store = getShopStore();
  store.profile.pincode = pincode;
  return clone(store.profile);
}

export async function updateShopProfile(params: {
  pincode?: PincodeCode;
  shopName?: string;
  ownerName?: string;
  mobileOrEmail?: string;
}): Promise<ShopProfile> {
  const store = getShopStore();
  if (params.pincode) store.profile.pincode = params.pincode;
  if (params.shopName?.trim()) store.profile.shop_name = params.shopName.trim();
  if (params.ownerName?.trim()) store.profile.owner_name = params.ownerName.trim();
  if (params.mobileOrEmail?.trim()) {
    store.profile.mobile_or_email = params.mobileOrEmail.trim();
  }
  return clone(store.profile);
}

export async function addCurrentShopItem(params: {
  name: string;
  category?: TrendCategory;
  sellingPrice?: number;
  stockQty?: number;
}): Promise<ShopCurrentItem> {
  const store = getShopStore();
  const cleanName = params.name.trim();
  if (!cleanName) {
    throw new Error('Item name is required');
  }

  const item: ShopCurrentItem = {
    id: `cur-${Date.now()}`,
    name_en: cleanName,
    name_hi: cleanName,
    name_kn: cleanName,
    category: params.category ?? 'Daily Essentials',
    selling_price_inr: Math.max(1, params.sellingPrice ?? 25),
    stock_qty: Math.max(1, params.stockQty ?? 10),
    gst_pct: 5,
    added_at: new Date().toISOString(),
  };

  store.currentItems.unshift(item);
  return clone(item);
}

export async function removeCurrentShopItem(id: string): Promise<void> {
  const store = getShopStore();
  store.currentItems = store.currentItems.filter((item) => item.id !== id);
}

export async function saveTrendToBuyList(params: {
  trendId: string;
  cartonsQty?: number;
}): Promise<BuyListItem> {
  const store = getShopStore();
  const trend = store.trends.find((t) => t.id === params.trendId);
  if (!trend) {
    throw new Error(`Trend item ${params.trendId} not found`);
  }

  const existing = store.buyList.find((b) => b.trend_id === trend.id);
  const deltaQty = Math.max(1, params.cartonsQty ?? 1);
  if (existing) {
    existing.cartons_qty += deltaQty;
    return clone(existing);
  }

  const item: BuyListItem = {
    id: `buy-${Date.now()}`,
    trend_id: trend.id,
    name_en: trend.name_en,
    name_hi: trend.name_hi,
    name_kn: trend.name_kn,
    category: trend.category,
    cartons_qty: deltaQty,
    carton_units: trend.carton_units,
    carton_cost_inr: trend.carton_cost_inr,
    expected_revenue_inr: trend.expected_revenue_inr,
    expected_profit_inr: trend.expected_profit_inr,
    added_at: new Date().toISOString(),
  };

  store.buyList.unshift(item);
  return clone(item);
}

export async function updateBuyListCartons(params: {
  buyItemId: string;
  cartonsQty: number;
}): Promise<BuyListItem | null> {
  const store = getShopStore();
  if (params.cartonsQty <= 0) {
    store.buyList = store.buyList.filter((b) => b.id !== params.buyItemId);
    return null;
  }
  const found = store.buyList.find((b) => b.id === params.buyItemId);
  if (!found) {
    throw new Error('Buy list item not found');
  }
  found.cartons_qty = Math.floor(params.cartonsQty);
  return clone(found);
}

export async function markBuyItemPurchased(buyItemId: string): Promise<{
  movedItem: ShopCurrentItem;
  remainingBuyList: BuyListItem[];
}> {
  const store = getShopStore();
  const index = store.buyList.findIndex((b) => b.id === buyItemId);
  if (index === -1) {
    throw new Error('Buy list item not found');
  }
  const [buyItem] = store.buyList.splice(index, 1);
  const perUnitSelling = Math.round(buyItem.expected_revenue_inr / buyItem.carton_units);

  const movedItem: ShopCurrentItem = {
    id: `cur-bought-${Date.now()}`,
    name_en: buyItem.name_en,
    name_hi: buyItem.name_hi,
    name_kn: buyItem.name_kn,
    category: buyItem.category,
    selling_price_inr: Math.max(5, perUnitSelling),
    stock_qty: buyItem.cartons_qty * buyItem.carton_units,
    gst_pct: buyItem.category === 'Milk & Dairy' ? 0 : 12,
    added_at: new Date().toISOString(),
  };

  store.currentItems.unshift(movedItem);

  return {
    movedItem: clone(movedItem),
    remainingBuyList: clone(store.buyList),
  };
}

export async function createQuickBill(params: {
  customerName?: string;
  customerPhone?: string;
  isGstInvoice?: boolean;
  paymentMode?: PaymentMode;
  khataCustomerId?: string;
  lines: { itemId: string; qty: number }[];
}): Promise<{
  bill: QuickBillRecord;
  currentItems: ShopCurrentItem[];
  customerAlerts: CustomerAlertLog[];
  khataList: KhataEntry[];
  agentTasks: AgentTask[];
  todaySalesInr: number;
}> {
  const store = getShopStore();
  const validLines = params.lines.filter((l) => l.qty > 0);
  if (validLines.length === 0) {
    throw new Error('Select at least 1 item to generate a bill');
  }

  const isGst = params.isGstInvoice !== false;
  const paymentMode: PaymentMode = params.paymentMode ?? 'upi';
  const paymentStatus: PaymentStatus =
    paymentMode === 'khata' ? 'khata_unpaid' : 'paid';
  const billItems: QuickBillLine[] = [];
  const lowStockAlerts: LowStockTrigger[] = [];
  let grandTotal = 0;
  let gstTotal = 0;

  for (const line of validLines) {
    const shelfItem = store.currentItems.find((i) => i.id === line.itemId);
    if (!shelfItem) continue;

    const billedQty = Math.max(1, Math.floor(line.qty));
    const lineTotal = billedQty * shelfItem.selling_price_inr;
    const lineGst = isGst
      ? Math.round(lineTotal - lineTotal / (1 + shelfItem.gst_pct / 100))
      : 0;

    shelfItem.stock_qty = Math.max(0, shelfItem.stock_qty - billedQty);

    if (shelfItem.stock_qty < 5) {
      lowStockAlerts.push({
        item_id: shelfItem.id,
        name_en: shelfItem.name_en,
        name_hi: shelfItem.name_hi,
        name_kn: shelfItem.name_kn,
        remaining_qty: shelfItem.stock_qty,
      });
    }

    grandTotal += lineTotal;
    gstTotal += lineGst;

    billItems.push({
      item_id: shelfItem.id,
      name_en: shelfItem.name_en,
      name_hi: shelfItem.name_hi,
      name_kn: shelfItem.name_kn,
      qty: billedQty,
      unit_price: shelfItem.selling_price_inr,
      gst_pct: isGst ? shelfItem.gst_pct : 0,
      line_total: lineTotal,
    });
  }

  if (billItems.length === 0) {
    throw new Error('No matching shelf items found');
  }

  const invoiceNo = `INV-${store.billCounter}`;
  store.billCounter += 1;
  const billId = `bill-${Date.now()}`;

  let resolvedCustomerName = params.customerName?.trim() || 'Walk-in Customer';
  let resolvedPhone = params.customerPhone?.trim() || 'Counter Cash / UPI';
  let linkedKhataId = params.khataCustomerId;

  if (paymentMode === 'khata') {
    const productSummary = billItems
      .map((i) => `${i.name_en} ×${i.qty}`)
      .join(', ');
    const khataRes = applyBillToKhata(store, {
      khataCustomerId: params.khataCustomerId,
      customerName: params.customerName,
      billId,
      invoiceNo,
      productSummary,
      amountInr: Math.round(grandTotal),
    });
    linkedKhataId = khataRes.entry.id;
    resolvedCustomerName = khataRes.entry.customer_name;
    resolvedPhone = khataRes.entry.phone;
  }

  const bill: QuickBillRecord = {
    id: billId,
    invoice_no: invoiceNo,
    customer_name: resolvedCustomerName,
    customer_phone: resolvedPhone,
    source: 'counter',
    is_gst_invoice: isGst,
    payment_mode: paymentMode,
    payment_status: paymentStatus,
    khata_customer_id: linkedKhataId,
    items: billItems,
    subtotal_inr: Math.round(grandTotal - gstTotal),
    gst_inr: gstTotal,
    grand_total_inr: Math.round(grandTotal),
    estimated_profit_inr: Math.round(grandTotal * 0.21),
    low_stock_alerts: lowStockAlerts,
    created_at: new Date().toISOString(),
  };

  store.salesBills.unshift(bill);

  store.customerAlerts.unshift({
    id: `alert-bill-${Date.now()}`,
    alert_type: paymentMode === 'khata' ? 'khata_reminder' : 'bill_receipt',
    customer_target: `${bill.customer_name} (${bill.customer_phone})`,
    locale: 'en',
    message:
      paymentMode === 'khata'
        ? `Added ${formatINR(bill.grand_total_inr)} (#${bill.invoice_no}) to ${bill.customer_name}'s Khata at Sri Lakshmi Stores.`
        : `Thank you for shopping at Sri Lakshmi Stores! Your digital ${
            isGst ? 'GST bill' : 'estimate slip'
          } #${bill.invoice_no} of ${formatINR(bill.grand_total_inr)} is confirmed.`,
    status: 'Delivered',
    created_at: new Date().toISOString(),
  });

  for (const low of lowStockAlerts) {
    store.agentTasks.unshift({
      id: `agent-low-${low.item_id}-${Date.now()}`,
      tag: 'Auto-Detected',
      title_en: `${low.name_en} dropped to ${low.remaining_qty} units after Bill #${invoiceNo} -> Drafted 1-Carton restock item in My Buy List.`,
      title_hi: `बिल #${invoiceNo} के बाद ${low.name_hi} केवल ${low.remaining_qty} यूनिट बचा -> खरीद सूची में 1-कार्टन रीस्टॉक तैयार।`,
      title_kn: `ಬಿಲ್ #${invoiceNo} ನಂತರ ${low.name_kn} ಕೇವಲ ${low.remaining_qty} ಉಳಿದಿದೆ -> ಖರೀದಿ ಪಟ್ಟಿಗೆ 1-ಕಾರ್ಟನ್ ಸಿದ್ಧ.`,
      status: 'pending',
      action_type: 'restock_carton',
      target_id: low.item_id,
      created_at: new Date().toISOString(),
    });
  }

  const { todaySalesInr } = computeReportAggregates(store);

  return {
    bill: clone(bill),
    currentItems: clone(store.currentItems),
    customerAlerts: clone(store.customerAlerts),
    khataList: clone(store.khataList),
    agentTasks: clone(store.agentTasks),
    todaySalesInr,
  };
}

export async function sendCustomerAlert(params: {
  alertType: 'restock_broadcast' | 'bill_receipt' | 'khata_reminder';
  customerTarget: string;
  locale: Locale;
  message: string;
}): Promise<{
  alert: CustomerAlertLog;
  customerAlerts: CustomerAlertLog[];
}> {
  const store = getShopStore();
  const cleanMessage = params.message.trim();
  if (!cleanMessage) {
    throw new Error('Alert message cannot be empty');
  }

  const alert: CustomerAlertLog = {
    id: `alert-${Date.now()}`,
    alert_type: params.alertType,
    customer_target: params.customerTarget.trim() || 'Local Neighbourhood Customers',
    locale: params.locale,
    message: cleanMessage,
    status: 'Delivered',
    created_at: new Date().toISOString(),
  };

  store.customerAlerts.unshift(alert);

  return {
    alert: clone(alert),
    customerAlerts: clone(store.customerAlerts),
  };
}

export async function sendKhataReminder(params: {
  khataId: string;
  locale: Locale;
  itemized?: boolean;
}): Promise<{
  entry: KhataEntry;
  khataList: KhataEntry[];
  customerAlerts: CustomerAlertLog[];
  agentTasks: AgentTask[];
}> {
  const store = getShopStore();
  const entry = store.khataList.find((k) => k.id === params.khataId);
  if (!entry) {
    throw new Error('Khata customer not found');
  }

  const amt = formatINR(entry.due_inr);
  const itemsBreakdown = entry.items
    .map((i) => `${i.date_label}: ${i.product_summary} ${formatINR(i.amount_inr)}`)
    .join(' + ');

  const message = params.itemized && itemsBreakdown
    ? params.locale === 'hi'
      ? `नमस्ते ${entry.customer_name} जी, आपका खाता ₹500 की सीमा पार कर गया है (कुल ${amt}): ${itemsBreakdown}। कृपया भुगतान करें — श्री लक्ष्मी स्टोर्स।`
      : params.locale === 'kn'
      ? `ನಮಸ್ಕಾರ ${entry.customer_name} ಅವರೇ, ನಿಮ್ಮ ಖಾತಾ ₹500 ಮಿತಿ ದಾಟಿದೆ (ಒಟ್ಟು ${amt}): ${itemsBreakdown}. ದಯವಿಟ್ಟು ಪಾವತಿಸಿ — ಶ್ರೀ ಲಕ್ಷ್ಮಿ ಸ್ಟೋರ್ಸ್.`
      : `Namaste ${entry.customer_name}, your Khata crossed ${formatINR(entry.threshold_inr)} (Total ${amt}): ${itemsBreakdown}. Please pay at Sri Lakshmi Stores.`
    : params.locale === 'hi'
    ? `नमस्ते ${entry.customer_name} जी, श्री लक्ष्मी स्टोर्स से विनम्र निवेदन है कि आपका ${amt} का बकाया खाता कृपया सुविधा अनुसार जमा करें। धन्यवाद!`
    : params.locale === 'kn'
    ? `ನಮಸ್ಕಾರ ${entry.customer_name} ಅವರೇ, ಶ್ರೀ ಲಕ್ಷ್ಮಿ ಸ್ಟೋರ್ಸ್‌ನಲ್ಲಿ ನಿಮ್ಮ ${amt} ಬಾಕಿ ಮೊತ್ತವನ್ನು ದಯವಿಟ್ಟು ಪಾವತಿಸಿ. ಧನ್ಯವಾದಗಳು!`
    : `Namaste ${entry.customer_name}, polite reminder from Sri Lakshmi Stores: your khata balance of ${amt} is pending. Thank you!`;

  entry.reminder_sent = true;
  entry.updated_at = new Date().toISOString();

  store.customerAlerts.unshift({
    id: `alert-khata-${Date.now()}`,
    alert_type: 'khata_reminder',
    customer_target: `${entry.customer_name} (${entry.phone})`,
    locale: params.locale,
    message,
    status: 'Delivered',
    created_at: new Date().toISOString(),
  });

  // Resolve any open threshold/reminder agent tasks for this customer
  for (const t of store.agentTasks) {
    if (
      t.target_id === entry.id &&
      (t.action_type === 'khata_threshold_bill' || t.action_type === 'khata_reminder')
    ) {
      t.status = 'approved';
    }
  }

  return {
    entry: clone(entry),
    khataList: clone(store.khataList),
    customerAlerts: clone(store.customerAlerts),
    agentTasks: clone(store.agentTasks),
  };
}

export async function markKhataPaid(khataId: string): Promise<{
  entry: KhataEntry;
  khataList: KhataEntry[];
  salesBills: QuickBillRecord[];
  cashDrawer: CashDrawerSummary;
  monthlyBreakdown: MonthlyProfitBreakdown;
  agentTasks: AgentTask[];
}> {
  const store = getShopStore();
  const entry = store.khataList.find((k) => k.id === khataId);
  if (!entry) {
    throw new Error('Khata customer not found');
  }

  if (entry.status !== 'paid') {
    store.khataCollectionsInr += entry.due_inr;
    entry.due_inr = 0;
    entry.status = 'paid';
    entry.threshold_reached = false;
    entry.updated_at = new Date().toISOString();

    // Mark all linked Khata • Unpaid invoices as Paid (Khata Settled)
    for (const bill of store.salesBills) {
      if (bill.khata_customer_id === entry.id && bill.payment_status === 'khata_unpaid') {
        bill.payment_status = 'khata_settled';
      }
    }

    for (const t of store.agentTasks) {
      if (
        t.target_id === entry.id &&
        (t.action_type === 'khata_threshold_bill' || t.action_type === 'khata_reminder')
      ) {
        t.status = 'approved';
      }
    }
  }

  const { cashDrawer, monthlyBreakdown } = computeReportAggregates(store);

  return {
    entry: clone(entry),
    khataList: clone(store.khataList),
    salesBills: clone(store.salesBills),
    cashDrawer,
    monthlyBreakdown,
    agentTasks: clone(store.agentTasks),
  };
}

export async function approveAgentTask(params: {
  taskId: string;
  locale: Locale;
}): Promise<{
  task: AgentTask;
  agentTasks: AgentTask[];
  buyList: BuyListItem[];
  customerAlerts: CustomerAlertLog[];
  khataList: KhataEntry[];
}> {
  const store = getShopStore();
  const task = store.agentTasks.find((t) => t.id === params.taskId);
  if (!task) {
    throw new Error('Agent task not found');
  }

  if (task.status !== 'approved') {
    if (task.action_type === 'restock_carton') {
      await saveTrendToBuyList({ trendId: 'trend-amul-kool', cartonsQty: 1 });
    } else if (task.action_type === 'khata_threshold_bill' && task.target_id) {
      await sendKhataReminder({
        khataId: task.target_id,
        locale: params.locale,
        itemized: true,
      });
    } else if (task.action_type === 'khata_reminder' && task.target_id) {
      await sendKhataReminder({ khataId: task.target_id, locale: params.locale });
    } else if (task.action_type === 'broadcast_stock') {
      const msg =
        params.locale === 'hi'
          ? 'श्री लक्ष्मी स्टोर्स में ताज़ा चोको बिस्कुट और कोल्ड कॉफी आ गई है! आज ही पधारें।'
          : params.locale === 'kn'
          ? 'ಶ್ರೀ ಲಕ್ಷ್ಮಿ ಸ್ಟೋರ್ಸ್‌ನಲ್ಲಿ ತಾಜಾ ಚೋಕೋ ಬಿಸ್ಕತ್ತು ಮತ್ತು ಕೋಲ್ಡ್ ಕಾಫಿ ಬಂದಿದೆ! ಇಂದೇ ಭೇಟಿ ನೀಡಿ.'
          : 'Fresh Choco Biscuits & Chilled Cold Coffee just arrived at Sri Lakshmi Stores! Visit us today.';
      await sendCustomerAlert({
        alertType: 'restock_broadcast',
        customerTarget: '28 Regular Neighbourhood Buyers (Bidar 585401)',
        locale: params.locale,
        message: msg,
      });
    }
    task.status = 'approved';
  }

  return {
    task: clone(task),
    agentTasks: clone(store.agentTasks),
    buyList: clone(store.buyList),
    customerAlerts: clone(store.customerAlerts),
    khataList: clone(store.khataList),
  };
}

export async function recordVoiceSale(
  parsed: ParsedVoiceSale,
  locale: Locale = 'en'
): Promise<RecordedVoiceSaleResult> {
  const store = getShopStore();

  const shelfItem =
    (parsed.matched_item_id
      ? store.currentItems.find((i) => i.id === parsed.matched_item_id)
      : undefined) ??
    store.currentItems.find(
      (i) => i.name_en.toLowerCase() === parsed.product_name.toLowerCase()
    );

  let deductedFromInventory = false;
  let remainingStock: number | undefined;
  const lowStockAlerts: LowStockTrigger[] = [];

  if (shelfItem) {
    shelfItem.stock_qty = Math.max(0, shelfItem.stock_qty - parsed.quantity);
    deductedFromInventory = true;
    remainingStock = shelfItem.stock_qty;

    if (shelfItem.stock_qty < 5) {
      lowStockAlerts.push({
        item_id: shelfItem.id,
        name_en: shelfItem.name_en,
        name_hi: shelfItem.name_hi,
        name_kn: shelfItem.name_kn,
        remaining_qty: shelfItem.stock_qty,
      });
    }
  }

  const invoiceNo = `INV-${store.billCounter}`;
  store.billCounter += 1;
  const billId = `bill-${Date.now()}`;

  const unitPrice = Math.max(1, Math.round(parsed.total_amount_inr / parsed.quantity));
  const line: QuickBillLine = {
    item_id: shelfItem?.id ?? `voice-${Date.now()}`,
    name_en: shelfItem?.name_en ?? parsed.product_name,
    name_hi: shelfItem?.name_hi ?? parsed.product_name,
    name_kn: shelfItem?.name_kn ?? parsed.product_name,
    qty: parsed.quantity,
    unit_price: unitPrice,
    gst_pct: 0,
    line_total: parsed.total_amount_inr,
  };

  const isKhata = parsed.payment_mode === 'khata';
  let khataEntry: KhataEntry | undefined;
  let thresholdTriggered = false;
  let resolvedName = isKhata
    ? parsed.customer_name || 'Regular Khata Customer'
    : 'Voice Quick-Log';
  let resolvedPhone = isKhata ? '+91 98450 33112' : 'Paid (Counter)';
  let linkedKhataId = parsed.khata_customer_id;

  if (isKhata) {
    const khataRes = applyBillToKhata(store, {
      khataCustomerId: parsed.khata_customer_id,
      customerName: parsed.customer_name,
      billId,
      invoiceNo,
      productSummary:
        parsed.quantity > 1
          ? `${line.name_en} ×${parsed.quantity}`
          : line.name_en,
      amountInr: parsed.total_amount_inr,
    });
    khataEntry = clone(khataRes.entry);
    thresholdTriggered = khataRes.thresholdTriggered;
    linkedKhataId = khataRes.entry.id;
    resolvedName = khataRes.entry.customer_name;
    resolvedPhone = khataRes.entry.phone;
  }

  const bill: QuickBillRecord = {
    id: billId,
    invoice_no: invoiceNo,
    customer_name: resolvedName,
    customer_phone: resolvedPhone,
    source: 'voice',
    is_gst_invoice: false,
    payment_mode: isKhata ? 'khata' : 'cash',
    payment_status: isKhata ? 'khata_unpaid' : 'paid',
    khata_customer_id: linkedKhataId,
    items: [line],
    subtotal_inr: parsed.total_amount_inr,
    gst_inr: 0,
    grand_total_inr: parsed.total_amount_inr,
    estimated_profit_inr: Math.round(parsed.total_amount_inr * 0.21),
    low_stock_alerts: lowStockAlerts,
    created_at: new Date().toISOString(),
  };

  store.salesBills.unshift(bill);

  for (const low of lowStockAlerts) {
    store.agentTasks.unshift({
      id: `agent-low-${low.item_id}-${Date.now()}`,
      tag: 'Auto-Detected',
      title_en: `${low.name_en} dropped to ${low.remaining_qty} units after Voice Bill #${invoiceNo} -> Drafted 1-Carton restock item in My Buy List.`,
      title_hi: `वॉइस बिल #${invoiceNo} के बाद ${low.name_hi} केवल ${low.remaining_qty} यूनिट बचा -> खरीद सूची में 1-कार्टन रीस्टॉक तैयार।`,
      title_kn: `ವಾಯ್ಸ್ ಬಿಲ್ #${invoiceNo} ನಂತರ ${low.name_kn} ಕೇವಲ ${low.remaining_qty} ಉಳಿದಿದೆ -> ಖರೀದಿ ಪಟ್ಟಿಗೆ 1-ಕಾರ್ಟನ್ ಸಿದ್ಧ.`,
      status: 'pending',
      action_type: 'restock_carton',
      target_id: low.item_id,
      created_at: new Date().toISOString(),
    });
  }

  const amtFormatted = formatINR(parsed.total_amount_inr);
  const confirmationSpeech = isKhata && khataEntry
    ? locale === 'hi'
      ? `${khataEntry.customer_name} के खाते में ${amtFormatted} (${parsed.product_name}) जोड़ दिया गया है। कुल बकाया ${formatINR(khataEntry.due_inr)}।`
      : locale === 'kn'
      ? `${khataEntry.customer_name} ಖಾತಾಕ್ಕೆ ${amtFormatted} (${parsed.product_name}) ಸೇರಿಸಲಾಗಿದೆ. ಒಟ್ಟು ಬಾಕಿ ${formatINR(khataEntry.due_inr)}.`
      : `${amtFormatted} (${parsed.product_name}) added to ${khataEntry.customer_name}'s Khata (#${invoiceNo}). Total due: ${formatINR(khataEntry.due_inr)}.`
    : locale === 'hi'
    ? `${amtFormatted} की ${line.name_hi} सेल इनवॉइस #${invoiceNo} में सेव हो गई है।`
    : locale === 'kn'
    ? `${amtFormatted} ಮೌಲ್ಯದ ${line.name_kn} ಮಾರಾಟ ಇನ್‌ವಾಯ್ಸ್ #${invoiceNo} ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.`
    : `${amtFormatted} की ${parsed.product_name} sale invoice #${invoiceNo} mein save ho gayi hai.`;

  return {
    bill: clone(bill),
    parsed,
    deductedFromInventory,
    remainingStock,
    khataEntry,
    thresholdTriggered,
    confirmationSpeech,
  };
}

export async function undoQuickBill(billId: string): Promise<{
  removedBillId: string;
  salesBills: QuickBillRecord[];
  currentItems: ShopCurrentItem[];
  khataList: KhataEntry[];
  todaySalesInr: number;
}> {
  const store = getShopStore();
  const idx = store.salesBills.findIndex((b) => b.id === billId);
  if (idx === -1) {
    throw new Error('Invoice not found');
  }
  const [removed] = store.salesBills.splice(idx, 1);

  for (const line of removed.items) {
    const shelfItem = store.currentItems.find((i) => i.id === line.item_id);
    if (shelfItem) {
      shelfItem.stock_qty += line.qty;
    }
  }

  if (removed.payment_status === 'khata_unpaid' && removed.khata_customer_id) {
    const entry = store.khataList.find((k) => k.id === removed.khata_customer_id);
    if (entry) {
      entry.due_inr = Math.max(0, entry.due_inr - removed.grand_total_inr);
      entry.items = entry.items.filter((i) => i.bill_id !== removed.id);
      entry.threshold_reached = entry.due_inr >= entry.threshold_inr;
      if (entry.due_inr === 0) entry.status = 'paid';
    }
  }

  const { todaySalesInr } = computeReportAggregates(store);

  return {
    removedBillId: removed.id,
    salesBills: clone(store.salesBills),
    currentItems: clone(store.currentItems),
    khataList: clone(store.khataList),
    todaySalesInr,
  };
}

export { formatINR };
