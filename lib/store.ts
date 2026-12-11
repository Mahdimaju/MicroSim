import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { hashPassword } from "./crypto";
import { SEED_MODULES } from "./modules-seed";
import {
  DAILY_QUOTA_LIMITS,
  type DatabaseSchema,
  type ModuleRecord,
  type UserRecord,
  type UserTier,
} from "./types";

// shortcut: file-backed JSON store for zero-config local MVP; upgrade to Prisma + PostgreSQL when DATABASE_URL is configured
const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "microsim.json");

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function createInitialDb(): DatabaseSchema {
  return {
    users: [
      {
        id: "user-admin-local",
        email: "admin@latihcepat.id",
        name: "Admin LatihCepat",
        password_hash: hashPassword("admin123"),
        role: "ADMIN",
        tier: "SUBSCRIBER",
        pass_expires_at: null,
        daily_quota_used: 0,
        quota_date: todayIsoDate(),
        created_at: new Date().toISOString(),
      },
    ],
    modules: structuredClone(SEED_MODULES),
    sessions: [],
    session_turns: [],
    transactions: [],
    guest_quotas: {},
  };
}

function ensureStoreFile(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const initial = createInitialDb();
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as DatabaseSchema;
    if (!Array.isArray(parsed.modules) || parsed.modules.length === 0) {
      parsed.modules = structuredClone(SEED_MODULES);
    }
    if (!parsed.guest_quotas) parsed.guest_quotas = {};
    return parsed;
  } catch {
    const fallback = createInitialDb();
    fs.writeFileSync(DATA_FILE, JSON.stringify(fallback, null, 2), "utf-8");
    return fallback;
  }
}

export function readDb(): DatabaseSchema {
  return ensureStoreFile();
}

export function mutateDb<T>(updater: (db: DatabaseSchema) => T): T {
  const db = ensureStoreFile();
  const result = updater(db);
  const tmpFile = `${DATA_FILE}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(tmpFile, DATA_FILE);
  return result;
}

export function getEffectiveTier(user: UserRecord | null): UserTier {
  if (!user) return "FREE";
  if (user.tier === "PRO_PASS" && user.pass_expires_at) {
    if (new Date(user.pass_expires_at).getTime() < Date.now()) {
      return "FREE";
    }
  }
  return user.tier;
}

export function canAccessModule(user: UserRecord | null, mod: ModuleRecord): boolean {
  if (mod.coming_soon) return false;
  if (!mod.is_premium) return true;
  if (!user) return false;
  if (user.role === "ADMIN") return true;
  const tier = getEffectiveTier(user);
  if (tier === "SUBSCRIBER") return true;
  if (tier === "PRO_PASS" && mod.category === "INTERVIEW") return true;
  return false;
}

export function getQuotaStatus(
  db: DatabaseSchema,
  user: UserRecord | null,
  guestKey: string
): { used: number; limit: number; remaining: number } {
  const today = todayIsoDate();
  if (user) {
    const tier = getEffectiveTier(user);
    const limit = DAILY_QUOTA_LIMITS[tier];
    const used = user.quota_date === today ? user.daily_quota_used : 0;
    return { used, limit, remaining: Math.max(0, limit - used) };
  }
  const entry = db.guest_quotas[guestKey];
  const limit = DAILY_QUOTA_LIMITS.GUEST;
  const used = entry && entry.date === today ? entry.count : 0;
  return { used, limit, remaining: Math.max(0, limit - used) };
}

export function consumeDailyQuota(
  db: DatabaseSchema,
  user: UserRecord | null,
  guestKey: string
): { allowed: boolean; used: number; limit: number } {
  const today = todayIsoDate();
  if (user) {
    const tier = getEffectiveTier(user);
    const limit = DAILY_QUOTA_LIMITS[tier];
    if (user.quota_date !== today) {
      user.quota_date = today;
      user.daily_quota_used = 0;
    }
    if (user.daily_quota_used >= limit) {
      return { allowed: false, used: user.daily_quota_used, limit };
    }
    user.daily_quota_used += 1;
    return { allowed: true, used: user.daily_quota_used, limit };
  }

  const limit = DAILY_QUOTA_LIMITS.GUEST;
  const existing = db.guest_quotas[guestKey];
  const currentCount = existing && existing.date === today ? existing.count : 0;
  if (currentCount >= limit) {
    return { allowed: false, used: currentCount, limit };
  }
  db.guest_quotas[guestKey] = { date: today, count: currentCount + 1 };
  return { allowed: true, used: currentCount + 1, limit };
}

export function getModulesList(): ModuleRecord[] {
  return readDb().modules;
}

export function getModuleBySlug(slug: string): ModuleRecord | undefined {
  return readDb().modules.find((m) => m.slug === slug);
}
