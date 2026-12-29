import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-16">
      <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
        <p>© {new Date().getFullYear()} Campus Lost &amp; Found. Helping our community reconnect.</p>
        <div className="flex items-center gap-6">
          <Link href="/items" className="hover:text-blue-900 transition-colors">
            Browse Items
          </Link>
          <Link href="/report" className="hover:text-blue-900 transition-colors">
            Report an Item
          </Link>
          <Link href="/my-items" className="hover:text-blue-900 transition-colors">
            My Reports
          </Link>
        </div>
      </div>
    </footer>
  );
}
