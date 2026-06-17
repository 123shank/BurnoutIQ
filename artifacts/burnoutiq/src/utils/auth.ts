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
  const raw =
    localStorage.getItem(USER_KEY) ?? sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return !!(
    localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)
  );
}
