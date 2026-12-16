// Página privada: solo se ve con la sesión iniciada. Si no, WorkOS pide iniciar sesión.
import { Suspense } from "react";
import { withAuth } from "@workos-inc/authkit-nextjs";
import MiCuenta from "@/components/MiCuenta";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Cuenta />
    </Suspense>
  );
}

async function Cuenta() {
  const { user } = await withAuth({ ensureSignedIn: true });
  const nombre = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  return <MiCuenta userId={user.id} nombre={nombre} correo={user.email} />;
}
