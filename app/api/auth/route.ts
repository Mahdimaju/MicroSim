import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  getGuestIdReadOnly,
  getSessionUserId,
  hashPassword,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { getEffectiveTier, getQuotaStatus, mutateDb, readDb } from "@/lib/store";

export async function GET() {
  const userId = await getSessionUserId();
  const guestId = (await getGuestIdReadOnly()) ?? "guest-anon";
  const db = readDb();
  const user = userId ? db.users.find((u) => u.id === userId) ?? null : null;
  const quota = getQuotaStatus(db, user, guestId);

  if (!user) {
    return NextResponse.json({ user: null, quota });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      tier: getEffectiveTier(user),
      pass_expires_at: user.pass_expires_at,
    },
    quota,
  });
}

export async function POST(req: Request) {
  let body: {
    action?: "login" | "register";
    email?: string;
    password?: string;
    name?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }

  const action = body.action === "register" ? "register" : "login";
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  const name = (body.name ?? "").trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Masukkan alamat email yang valid (contoh: nama@email.com)." },
      { status: 400 }
    );
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Kata sandi minimal 6 karakter." },
      { status: 400 }
    );
  }

  const guestId = await getGuestIdReadOnly();

  if (action === "register") {
    if (name.length < 2) {
      return NextResponse.json(
        { error: "Nama lengkap minimal 2 karakter." },
        { status: 400 }
      );
    }

    const result = mutateDb((db) => {
      const exists = db.users.find((u) => u.email === email);
      if (exists) return { conflict: true as const };

      const newUser = {
        id: `user-${crypto.randomUUID()}`,
        email,
        name,
        password_hash: hashPassword(password),
        role: "USER" as const,
        tier: "FREE" as const,
        pass_expires_at: null,
        daily_quota_used: 0,
        quota_date: new Date().toISOString().slice(0, 10),
        created_at: new Date().toISOString(),
      };
      db.users.push(newUser);

      // Claim prior guest simulation sessions so progress is preserved
      if (guestId) {
        for (const s of db.sessions) {
          if (s.guest_id === guestId && !s.user_id) {
            s.user_id = newUser.id;
          }
        }
      }

      return { conflict: false as const, user: newUser };
    });

    if (result.conflict) {
      return NextResponse.json(
        { error: "Email ini sudah terdaftar. Silakan masuk dengan akun tersebut." },
        { status: 409 }
      );
    }

    await setSessionCookie(result.user.id);
    return NextResponse.json(
      {
        user: {
          id: result.user.id,
          email: result.user.email,
          name: result.user.name,
          role: result.user.role,
          tier: result.user.tier,
          pass_expires_at: result.user.pass_expires_at,
        },
      },
      { status: 201 }
    );
  }

  const loginResult = mutateDb((db) => {
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return null;
    }
    if (guestId) {
      for (const s of db.sessions) {
        if (s.guest_id === guestId && !s.user_id) {
          s.user_id = user.id;
        }
      }
    }
    return user;
  });

  if (!loginResult) {
    return NextResponse.json(
      { error: "Email atau kata sandi tidak cocok." },
      { status: 401 }
    );
  }

  await setSessionCookie(loginResult.id);
  return NextResponse.json({
    user: {
      id: loginResult.id,
      email: loginResult.email,
      name: loginResult.name,
      role: loginResult.role,
      tier: getEffectiveTier(loginResult),
      pass_expires_at: loginResult.pass_expires_at,
    },
  });
}

export async function DELETE() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
