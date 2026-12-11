import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/auth";
import { mutateDb } from "@/lib/store";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-webhook-signature");

  // Cryptographic HMAC signature verification before updating user tier (design.md Section 6)
  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Tanda tangan webhook tidak valid." },
      { status: 401 }
    );
  }

  let body: { external_id?: string; status?: "PAID" | "EXPIRED" };
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "Payload webhook bukan JSON valid." },
      { status: 400 }
    );
  }

  if (!body.external_id) {
    return NextResponse.json(
      { error: "external_id wajib disertakan." },
      { status: 400 }
    );
  }

  const result = mutateDb((db) => {
    const tx = db.transactions.find((t) => t.external_id === body.external_id);
    if (!tx) return { status: 404 as const, error: "Transaksi tidak ditemukan." };

    if (body.status === "EXPIRED") {
      tx.status = "EXPIRED";
      return { status: 200 as const, transaction: tx, userTier: null };
    }

    if (body.status !== "PAID") {
      return { status: 400 as const, error: "Status pembayaran tidak dikenali." };
    }

    const user = db.users.find((u) => u.id === tx.user_id);
    if (!user) {
      return { status: 404 as const, error: "Pengguna transaksi tidak ditemukan." };
    }

    tx.status = "PAID";
    tx.paid_at = new Date().toISOString();

    if (tx.package_type === "PRO_PASS") {
      const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      user.tier = "PRO_PASS";
      user.pass_expires_at = expires.toISOString();
    } else {
      user.tier = "SUBSCRIBER";
      user.pass_expires_at = null;
    }

    return {
      status: 200 as const,
      transaction: tx,
      userTier: user.tier,
      pass_expires_at: user.pass_expires_at,
    };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    ok: true,
    transaction: result.transaction,
    tier: result.userTier,
    pass_expires_at: result.pass_expires_at,
  });
}
