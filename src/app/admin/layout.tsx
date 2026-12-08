import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Painel | Foco no POCUS" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-svh bg-[#f5f6f8] text-ink">{children}</div>;
}
