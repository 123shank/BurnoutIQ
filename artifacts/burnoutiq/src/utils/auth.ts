const TOKEN_KEY = "burnoutiq_token";
const USER_KEY = "burnoutiq_user";

export interface AuthUser {
  email: string;
  role: "hr_admin" | "super_admin";
  loginAt: number;
}

export function login(email: string, remember: boolean): void {
  const token = btoa(`${email}:${Date.now()}:burnoutiq`);
  const user: AuthUser = {
    email,
    role: email.toLowerCase().includes("super") ? "super_admin" : "hr_admin",
    loginAt: Date.now(),
  };
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USER_KEY, JSON.stringify(user));
}

export function logout(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function getUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY) ?? sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return !!(localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY));
}

// Rate limiting: max 5 attempts per 15 minutes
const ATTEMPTS_KEY = "burnoutiq_attempts";
interface Attempts { count: number; firstAt: number }

export function recordAttempt(): { allowed: boolean; remaining: number } {
  const raw = localStorage.getItem(ATTEMPTS_KEY);
  const now = Date.now();
  const window = 15 * 60 * 1000;
  let state: Attempts = raw ? JSON.parse(raw) : { count: 0, firstAt: now };
  if (now - state.firstAt > window) state = { count: 0, firstAt: now };
  state.count++;
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(state));
  const remaining = 5 - state.count;
  return { allowed: state.count <= 5, remaining: Math.max(0, remaining) };
}

export function clearAttempts(): void {
  localStorage.removeItem(ATTEMPTS_KEY);
}

export function getRemainingAttempts(): number {
  const raw = localStorage.getItem(ATTEMPTS_KEY);
  if (!raw) return 5;
  const state: Attempts = JSON.parse(raw);
  const now = Date.now();
  if (now - state.firstAt > 15 * 60 * 1000) return 5;
  return Math.max(0, 5 - state.count);
}
