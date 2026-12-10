import { NextResponse } from 'next/server';
import {
  addCurrentShopItem,
  getShopSnapshot,
  markBuyItemPurchased,
  removeCurrentShopItem,
  saveTrendToBuyList,
  updateBuyListCartons,
} from '@/lib/data-service';
import { boundedString, hasJsonContentType, parseJsonBody } from '@/lib/api-validation';
import type { TrendCategory } from '@/types/kiranaiq';

export const dynamic = 'force-dynamic';

const VALID_CATEGORIES: TrendCategory[] = [
  'Milk & Dairy',
  'Biscuits & Snacks',
  'Cold Drinks',
  'Daily Essentials',
];

export async function GET() {
  const snapshot = await getShopSnapshot();
  return NextResponse.json({
    currentItems: snapshot.currentItems,
    buyList: snapshot.buyList,
  });
}

export async function POST(request: Request) {
  if (!hasJsonContentType(request)) {
    return NextResponse.json(
      { error: 'Content-Type must be application/json' },
      { status: 415 }
    );
  }

  const body = await parseJsonBody<{
    action?: unknown;
    name?: unknown;
    category?: unknown;
    sellingPrice?: unknown;
    trendId?: unknown;
    cartonsQty?: unknown;
    buyItemId?: unknown;
  }>(request);

  if (!body) {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    if (body.action === 'add_current') {
      const name = boundedString(body.name, 100);
      if (!name || name.length === 0) {
        return NextResponse.json(
          { error: 'Item name is required (max 100 characters)' },
          { status: 400 }
        );
      }
      const category = VALID_CATEGORIES.includes(body.category as TrendCategory)
        ? (body.category as TrendCategory)
        : undefined;
      const sellingPrice =
        typeof body.sellingPrice === 'number' &&
        Number.isFinite(body.sellingPrice) &&
        body.sellingPrice >= 1 &&
        body.sellingPrice <= 100000
          ? body.sellingPrice
          : undefined;

      const item = await addCurrentShopItem({
        name,
        category,
        sellingPrice,
      });
      return NextResponse.json({ ok: true, item });
    }

    if (body.action === 'add_buy_list') {
      const trendId = boundedString(body.trendId, 80);
      if (!trendId) {
        return NextResponse.json({ error: 'Valid trendId is required' }, { status: 400 });
      }
      const cartonsQty =
        typeof body.cartonsQty === 'number' &&
        Number.isFinite(body.cartonsQty) &&
        body.cartonsQty >= 1 &&
        body.cartonsQty <= 100
          ? Math.floor(body.cartonsQty)
          : 1;

      const item = await saveTrendToBuyList({
        trendId,
        cartonsQty,
      });
      return NextResponse.json({ ok: true, item });
    }

    if (body.action === 'mark_purchased') {
      const buyItemId = boundedString(body.buyItemId, 80);
      if (!buyItemId) {
        return NextResponse.json({ error: 'Valid buyItemId is required' }, { status: 400 });
      }
      const result = await markBuyItemPurchased(buyItemId);
      return NextResponse.json({ ok: true, ...result });
    }

    return NextResponse.json({ error: 'Invalid shop action' }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Shop action failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!hasJsonContentType(request)) {
    return NextResponse.json(
      { error: 'Content-Type must be application/json' },
      { status: 415 }
    );
  }

  const body = await parseJsonBody<{
    buyItemId?: unknown;
    cartonsQty?: unknown;
  }>(request);

  if (!body) {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  const buyItemId = boundedString(body.buyItemId, 80);
  if (
    !buyItemId ||
    typeof body.cartonsQty !== 'number' ||
    !Number.isFinite(body.cartonsQty) ||
    body.cartonsQty < 0 ||
    body.cartonsQty > 100
  ) {
    return NextResponse.json(
      { error: 'buyItemId and cartonsQty (0-100) are required' },
      { status: 400 }
    );
  }

  try {
    const item = await updateBuyListCartons({
      buyItemId,
      cartonsQty: Math.floor(body.cartonsQty),
    });
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Update failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const currentId = boundedString(searchParams.get('currentId'), 80);
  if (!currentId || currentId.length === 0) {
    return NextResponse.json({ error: 'Valid currentId is required' }, { status: 400 });
  }
  await removeCurrentShopItem(currentId);
  return NextResponse.json({ ok: true });
}
