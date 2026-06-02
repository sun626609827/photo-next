import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "管理后台 - Our Story",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {children}
    </div>
  );
}
