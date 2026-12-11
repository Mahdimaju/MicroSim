import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUserId, signWebhookPayload } from "@/lib/auth";
import { mutateDb } from "@/lib/store";
import type { PackageType, TransactionRecord } from "@/lib/types";

const PACKAGE_PRICES: Record<PackageType, number> = {
  PRO_PASS: 59000,
  SUBSCRIBER: 39000,
};

const VALID_METHODS = ["QRIS", "EWALLET", "VIRTUAL_ACCOUNT"] as const;

export async function POST(req: Request) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk membeli paket." },
      { status: 401 }
    );
  }

  let body: {
    package_type?: PackageType;
    payment_method?: (typeof VALID_METHODS)[number];
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Permintaan checkout tidak valid." },
      { status: 400 }
    );
  }

  const packageType: PackageType =
    body.package_type === "SUBSCRIBER" ? "SUBSCRIBER" : "PRO_PASS";
  const paymentMethod = VALID_METHODS.includes(
    body.payment_method as (typeof VALID_METHODS)[number]
  )
    ? (body.payment_method as (typeof VALID_METHODS)[number])
    : "QRIS";

  const amountIdr = PACKAGE_PRICES[packageType];
  const externalId = `LC-${Date.now().toString(36).toUpperCase()}-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;

  const paymentCode =
    paymentMethod === "QRIS"
      ? `00020101021226370016ID.LATIHCEPAT.QRIS0215${externalId}5405${amountIdr}5802ID`
      : paymentMethod === "EWALLET"
      ? `EWALLET-${externalId}`
      : `88019${Math.floor(10000000000 + Math.random() * 89999999999)}`;

  const created = mutateDb((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) return null;

    const tx: TransactionRecord = {
      id: `tx-${crypto.randomUUID()}`,
      user_id: user.id,
      package_type: packageType,
      amount_idr: amountIdr,
      payment_method: paymentMethod,
      status: "PENDING",
      external_id: externalId,
      payment_code: paymentCode,
      created_at: new Date().toISOString(),
      paid_at: null,
    };

    db.transactions.push(tx);
    return tx;
  });

  if (!created) {
    return NextResponse.json(
      { error: "Akun pengguna tidak ditemukan." },
      { status: 404 }
    );
  }

  // shortcut: local sandbox payment confirmation helper when Midtrans/Xendit credentials are unset; replace with real Midtrans Snap / Xendit invoice API in production
  const sandboxPayload = JSON.stringify({
    external_id: created.external_id,
    status: "PAID",
  });
  const sandboxSignature = signWebhookPayload(sandboxPayload);

  return NextResponse.json(
    {
      transaction: created,
      sandbox_mode: !process.env.PAYMENT_GATEWAY_KEY,
      sandbox_webhook: !process.env.PAYMENT_GATEWAY_KEY
        ? {
            payload: sandboxPayload,
            signature: sandboxSignature,
          }
        : null,
    },
    { status: 201 }
  );
}
