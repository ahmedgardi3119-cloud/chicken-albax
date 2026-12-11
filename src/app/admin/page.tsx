import type { Metadata } from "next";
import { authConfigured, isAdmin } from "@/lib/auth";
import { loadContentStrict } from "@/lib/content-store";
import type { SiteContent } from "@/lib/content-schema";
import AdminApp from "@/components/admin/AdminApp";
import AdminLogin from "@/components/admin/AdminLogin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin | Chicken Albax",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!authConfigured()) {
    return (
      <main className="grid min-h-screen place-items-center bg-brand-charcoal p-6 text-center text-white">
        <p>Admin is not set up yet (ADMIN_PASSWORD / ADMIN_SECRET missing).</p>
      </main>
    );
  }
  if (!(await isAdmin())) return <AdminLogin />;

  let content: SiteContent | null = null;
  let saved = false;
  try {
    const r = await loadContentStrict();
    content = r.content;
    saved = r.saved;
  } catch {
    content = null;
  }
  if (!content) {
    return (
      <main className="grid min-h-screen place-items-center bg-brand-charcoal p-6 text-center text-white">
        <p>Could not load data from storage. Refresh the page. (Your data is safe. Do not edit until this goes away.)</p>
      </main>
    );
  }
  return <AdminApp initial={content} initialSaved={saved} />;
}
