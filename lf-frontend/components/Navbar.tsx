import Link from "next/link";

export default function Navbar() {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="text-xl font-bold text-blue-900 tracking-tight whitespace-nowrap">
          Campus L&amp;F
        </Link>

        <div className="flex items-center gap-4 sm:gap-6 text-sm font-medium text-slate-700">
          <Link href="/" className="hover:text-blue-900 transition-colors">
            Home
          </Link>
          <Link href="/items" className="hover:text-blue-900 transition-colors">
            Browse
          </Link>
          <Link href="/my-items" className="hover:text-blue-900 transition-colors">
            My Reports
          </Link>
          <Link
            href="/report"
            className="bg-blue-900 text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap"
          >
            + Report
          </Link>
        </div>
      </nav>
    </header>
  );
}
