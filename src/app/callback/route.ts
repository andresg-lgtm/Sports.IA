// Aquí vuelve la persona después de iniciar sesión en WorkOS.
import { handleAuth } from "@workos-inc/authkit-nextjs";

export const GET = handleAuth();
