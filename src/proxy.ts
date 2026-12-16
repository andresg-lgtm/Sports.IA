// Portero de WorkOS: revisa la sesión en cada página y la mantiene al día.
// Si faltan las claves de WorkOS (por ejemplo, en Vercel), deja pasar a todos para que la app no se caiga.
import { NextResponse, type NextRequest, type NextFetchEvent } from "next/server";
import { authkitProxy } from "@workos-inc/authkit-nextjs";

const hayClaves = Boolean(process.env.WORKOS_CLIENT_ID && process.env.WORKOS_COOKIE_PASSWORD && process.env.NEXT_PUBLIC_WORKOS_REDIRECT_URI);
const portero = hayClaves ? authkitProxy() : null;

export default function proxy(request: NextRequest, event: NextFetchEvent) {
  if (!portero) return NextResponse.next();
  return portero(request, event);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
