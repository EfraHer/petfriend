import Image from "next/image";
import { redirect } from "next/navigation";
import { currentUser, homeFor } from "@/modules/auth/session.ts";
import { Logo } from "@/shared/ui/Logo";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (user) redirect(homeFor(user));
  return (
    <div className="auth">
      <main><Logo />{children}</main>
      <div className="auth-photo">
        <Image src="/images/gato.jpg" alt="" fill sizes="50vw" priority />
      </div>
    </div>
  );
}
