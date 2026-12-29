"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ItemCard from "@/components/ItemCard";
import { getMyItems, resolveItem } from "@/lib/api";
import type { Item } from "@/lib/types";

export default function MyItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [workingId, setWorkingId] = useState<string | null>(null);

  async function refresh() {
    setError("");
    try { setItems(await getMyItems()); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not load your reports."); }
    finally { setLoading(false); }
  }

  useEffect(() => { void refresh(); }, []);

  async function markResolved(id: string) {
    setWorkingId(id);
    setError("");
    try {
      await resolveItem(id);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update this report.");
    } finally { setWorkingId(null); }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="text-4xl font-bold text-slate-900">My Reports</h1>
      <p className="text-slate-500 mt-2">Reports created from this browser are shown here. Your identity is not displayed publicly.</p>
      {error && <p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mt-6">{error}</p>}
      {loading ? <p className="mt-10 text-slate-500">Loading your reports...</p> : items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center mt-10">
          <p className="font-semibold text-slate-900">You haven&apos;t reported anything from this browser yet</p>
          <p className="text-sm text-slate-500 mt-2">Lost or found something on campus? Report it so others can help.</p>
          <Link href="/report" className="inline-block bg-blue-900 text-white px-6 py-3 rounded-lg mt-6 hover:bg-blue-800">Report an item</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          {items.map((item) => (
            <div key={item.id}>
              <ItemCard item={item} />
              {item.status !== "RESOLVED" && <button disabled={workingId === item.id} onClick={() => void markResolved(item.id)} className="mt-3 w-full rounded-lg border border-blue-900 text-blue-900 py-3 font-semibold hover:bg-blue-50 disabled:opacity-50">{workingId === item.id ? "Updating..." : "Mark as resolved"}</button>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
