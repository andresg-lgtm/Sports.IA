// Manda a la persona a la página de inicio de sesión de WorkOS.
import { getSignInUrl } from "@workos-inc/authkit-nextjs";
import { redirect } from "next/navigation";

export async function GET() {
  redirect(await getSignInUrl());
}
