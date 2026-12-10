import { NextResponse } from 'next/server';
import { getShopSnapshot, updateShopProfile } from '@/lib/data-service';
import {
  boundedString,
  hasJsonContentType,
  isValidPincode,
  parseJsonBody,
} from '@/lib/api-validation';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pinParam = searchParams.get('pincode');
  if (pinParam && !isValidPincode(pinParam)) {
    return NextResponse.json({ error: 'Invalid pincode filter' }, { status: 400 });
  }

  const snapshot = await getShopSnapshot();
  const targetPincode = isValidPincode(pinParam) ? pinParam : snapshot.profile.pincode;
  const filtered = snapshot.trends.filter((t) => t.pincode === targetPincode);

  return NextResponse.json({
    pincode: targetPincode,
    trends: filtered.length > 0 ? filtered : snapshot.trends,
    buyList: snapshot.buyList,
  });
}

export async function PATCH(request: Request) {
  if (!hasJsonContentType(request)) {
    return NextResponse.json(
      { error: 'Content-Type must be application/json' },
      { status: 415 }
    );
  }

  const body = await parseJsonBody<{
    pincode?: unknown;
    shopName?: unknown;
    ownerName?: unknown;
    mobileOrEmail?: unknown;
  }>(request);
  if (!body || !isValidPincode(body.pincode)) {
    return NextResponse.json({ error: 'Invalid pincode' }, { status: 400 });
  }

  const shopName =
    body.shopName !== undefined ? boundedString(body.shopName, 80) : undefined;
  if (body.shopName !== undefined && shopName === null) {
    return NextResponse.json({ error: 'Invalid shopName' }, { status: 400 });
  }

  const mobileOrEmail =
    body.mobileOrEmail !== undefined
      ? boundedString(body.mobileOrEmail, 100)
      : undefined;
  if (body.mobileOrEmail !== undefined && mobileOrEmail === null) {
    return NextResponse.json({ error: 'Invalid mobileOrEmail' }, { status: 400 });
  }

  try {
    const profile = await updateShopProfile({
      pincode: body.pincode,
      shopName: shopName ?? undefined,
      mobileOrEmail: mobileOrEmail ?? undefined,
    });
    return NextResponse.json({ ok: true, profile });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to switch pincode';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
