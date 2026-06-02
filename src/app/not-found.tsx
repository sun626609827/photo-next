import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-6xl mb-4 opacity-50">🕊️</div>
      <h1 className="text-2xl font-bold text-gray-400 mb-2">404</h1>
      <p className="text-gray-500 mb-6">这个页面不存在</p>
      <Link
        href="/"
        className="px-4 py-2 rounded-lg neon-border border-neon-cyan/30 text-neon-cyan hover:bg-neon-cyan/10 transition-all duration-200 text-sm"
      >
        回到首页
      </Link>
    </div>
  );
}
