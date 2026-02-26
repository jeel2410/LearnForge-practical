import { cookies } from "next/headers";

const JWT_COOKIE = "jwt_token";

type JwtPayload = { sub?: string; email?: string; role?: string } | null;

function decodeJwtPayload(token: string): JwtPayload {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const json = atob(padded);
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<{
  userId: string | null;
  role: string | null;
  isLoggedIn: boolean;
}> {
  const cookieStore = await cookies();
  const token = cookieStore.get(JWT_COOKIE)?.value;
  if (!token) {
    return { userId: null, role: null, isLoggedIn: false };
  }
  const payload = decodeJwtPayload(token);
  return {
    userId: payload?.sub ?? null,
    role: payload?.role ?? null,
    isLoggedIn: true,
  };
}
