const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
const TOKEN_KEY = "jwt_token";
const USER_KEY = "auth_user";

const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png"] as const;
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "student" | "instructor";
  avatarUrl?: string | null;
  createdAt?: string;
}

export async function loginUser(email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.message ?? "Login failed");
  }

  const data = await res.json();
  if (typeof sessionStorage !== "undefined") {
    sessionStorage.setItem(TOKEN_KEY, data.token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));
  }
  if (typeof document !== "undefined") {
    document.cookie = `jwt_token=${data.token}; path=/; SameSite=Lax`;
  }
  return data as { token: string; user: AuthUser };
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof sessionStorage !== "undefined";
}

export function getToken(): string | null {
  if (!isBrowser()) return null;
  return sessionStorage.getItem(TOKEN_KEY);
}

export function getUser(): AuthUser | null {
  if (!isBrowser()) return null;
  const raw = sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function logout() {
  if (!isBrowser()) return;
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  document.cookie = "jwt_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
}

export function setUser(user: AuthUser) {
  if (!isBrowser()) return;
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function getProfile(): Promise<AuthUser> {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.message ?? "Failed to load profile");
  }
  return res.json() as Promise<AuthUser>;
}

export async function updateAvatar(file: File): Promise<AuthUser> {
  if (!ALLOWED_AVATAR_TYPES.includes(file.type as (typeof ALLOWED_AVATAR_TYPES)[number])) {
    throw new Error("Only JPEG and PNG images are allowed.");
  }
  if (file.size > MAX_AVATAR_BYTES) {
    throw new Error("Image must be 2 MB or smaller.");
  }
  const token = getToken();
  if (!token) throw new Error("Not authenticated");
  const form = new FormData();
  form.append("avatar", file);
  const res = await fetch(`${API_BASE}/auth/me/avatar`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.message ?? "Failed to update avatar");
  }
  const user = (await res.json()) as AuthUser;
  setUser(user);
  return user;
}

export function getAvatarUrl(avatarUrl: string | null | undefined): string | null {
  if (!avatarUrl) return null;
  const base = API_BASE.replace(/\/$/, "");
  const path = avatarUrl.startsWith("/") ? avatarUrl : `/${avatarUrl}`;
  return `${base}${path}`;
}
