import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Proteção de rota na BORDA: sem cookie de sessão → /login (antes de renderizar).
 * Só checa PRESENÇA do cookie (rápido); a validação real é o getSessao na página.
 * Login, API (incl. /api/auth), assets e /marca ficam de fora.
 */
export function middleware(request: NextRequest) {
  const cookie = getSessionCookie(request);
  if (!cookie) {
    const login = new URL("/login", request.url);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!login|reset-password|api|_next/static|_next/image|favicon.ico|marca).*)"],
};
