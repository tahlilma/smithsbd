import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-svh place-items-center bg-navy p-6">
      <div className="w-full max-w-sm bg-paper p-8">
        <p className="text-[34px]">
          <Logo />
        </p>
        <p className="eyebrow mt-6 text-ink-3">Store admin</p>
        <LoginForm />
      </div>
    </main>
  );
}
