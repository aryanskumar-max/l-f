import Link from "next/link";
import ItemCard from "@/components/ItemCard";
import { getItems } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let recent = [] as Awaited<ReturnType<typeof getItems>>;
  let loadError = false;

  try {
    recent = await getItems({ limit: 3 });
  } catch (error) {
    console.error("Could not load recent listings:", error);
    loadError = true;
  }

  return (
    <>
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <div className="inline-block bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm mb-6">
          📍 Your Campus Lost &amp; Found Community
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">
          Lost something?<br /><span className="text-blue-700">Let&apos;s find it together.</span>
        </h1>
        <p className="mt-6 text-slate-500 max-w-2xl mx-auto text-lg">
          A trusted community platform to report lost belongings, find missing items, and reconnect people with what matters.
        </p>

        <form action="/items" method="GET" className="max-w-2xl mx-auto mt-10 flex bg-white border border-slate-200 rounded-xl p-2 shadow-sm">
          <input type="search" name="q" placeholder="Search for a lost item..." className="flex-1 min-w-0 px-4 py-3 outline-none text-sm" />
          <button type="submit" className="bg-blue-900 text-white px-6 py-3 rounded-lg hover:bg-blue-800">Search</button>
        </form>

        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
          <Link href="/report?type=LOST" className="bg-blue-900 text-white px-8 py-4 rounded-xl font-semibold hover:bg-blue-800">+ Report Lost Item</Link>
          <Link href="/report?type=FOUND" className="bg-white border border-slate-300 px-8 py-4 rounded-xl font-semibold hover:bg-slate-100">+ Report Found Item</Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Recent Listings</h2>
            <p className="text-slate-500 mt-2">Recently reported lost and found items.</p>
          </div>
          <Link href="/items" className="text-blue-900 font-semibold hover:underline">View All Items</Link>
        </div>

        {loadError ? (
          <p className="bg-white border border-amber-200 rounded-xl p-6 text-amber-800">Listings are temporarily unavailable. Please check that the backend is running.</p>
        ) : recent.length === 0 ? (
          <p className="bg-white border border-slate-200 rounded-xl p-8 text-slate-500">No reports yet. Be the first to report an item.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recent.map((item) => <ItemCard key={item.id} item={item} />)}
          </div>
        )}
      </section>
    </>
  );
}
