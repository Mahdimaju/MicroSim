export type UserRole = "USER" | "ADMIN";
export type UserTier = "FREE" | "PRO_PASS" | "SUBSCRIBER";
export type ModuleCategory = "INTERVIEW" | "PROMPTING" | "FINANCE";
export type Difficulty = "Pemula" | "Menengah" | "Senior";
export type InputMode = "VOICE" | "TEXT";
export type SessionStatus = "IN_PROGRESS" | "COMPLETED";
export type AdaptiveAction = "LEVEL_UP" | "MAINTAIN" | "REINFORCE";
export type TransactionStatus = "PENDING" | "PAID" | "EXPIRED";
export type PackageType = "PRO_PASS" | "SUBSCRIBER";

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  role: UserRole;
  tier: UserTier;
  pass_expires_at: string | null;
  daily_quota_used: number;
  quota_date: string; // YYYY-MM-DD
  created_at: string;
}

export interface RubricSchema {
  keywords: string[];
  star_hint: string;
  ideal_example: string;
  followups: Record<AdaptiveAction, string[]>;
}

export interface ModuleRecord {
  id: string;
  slug: string;
  title: string;
  summary: string;
  interviewer_role: string;
  interviewer_initials: string;
  category: ModuleCategory;
  difficulty: Difficulty;
  duration_minutes: number;
  total_turns: number;
  is_premium: boolean;
  coming_soon?: boolean;
  system_prompt: string;
  rubric_schema: RubricSchema;
  initial_question: string;
  created_at: string;
}

export interface AiEvaluation {
  transcript: string;
  scores: {
    relevance: number;
    structure_star: number;
    clarity: number;
    overall: number;
  };
  filler_words_detected: string[];
  top_improvement: string;
  ideal_answer_example: string;
  next_difficulty_action: AdaptiveAction;
  next_question: string;
  evaluation_engine: "gemini" | "local_rubric";
}

export interface SessionRecord {
  id: string;
  user_id: string | null;
  guest_id: string | null;
  module_id: string;
  module_slug: string;
  module_title: string;
  status: SessionStatus;
  current_difficulty: Difficulty;
  current_question: string;
  total_turns: number;
  total_score: number | null;
  aspect_averages: {
    relevance: number;
    structure_star: number;
    clarity: number;
    filler_control: number;
  } | null;
  started_at: string;
  completed_at: string | null;
}

export interface SessionTurnRecord {
  id: string;
  session_id: string;
  turn_number: number;
  question_text: string;
  user_input_text: string;
  input_mode: InputMode;
  ai_evaluation: AiEvaluation;
  tokens_used: number;
  created_at: string;
}

export interface TransactionRecord {
  id: string;
  user_id: string;
  package_type: PackageType;
  amount_idr: number;
  payment_method: "QRIS" | "EWALLET" | "VIRTUAL_ACCOUNT";
  status: TransactionStatus;
  external_id: string;
  payment_code: string;
  created_at: string;
  paid_at: string | null;
}

export interface DatabaseSchema {
  users: UserRecord[];
  modules: ModuleRecord[];
  sessions: SessionRecord[];
  session_turns: SessionTurnRecord[];
  transactions: TransactionRecord[];
  guest_quotas: Record<string, { date: string; count: number }>;
}

export const DAILY_QUOTA_LIMITS: Record<UserTier | "GUEST", number> = {
  GUEST: 2,
  FREE: 2,
  PRO_PASS: 15,
  SUBSCRIBER: 30,
};
