"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ItemCard from "@/components/ItemCard";
import { getItems } from "@/lib/api";
import { CATEGORIES, type Item, type ItemType } from "@/lib/types";

function BrowseItems() {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState("ALL");
  const [type, setType] = useState<ItemType | "ALL">("ALL");

  useEffect(() => {
    let cancelled = false;
    getItems()
      .then((data) => { if (!cancelled) setItems(data); })
      .catch((err: Error) => { if (!cancelled) setError(err.message || "Could not load items. Please try again."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesQuery = !q || [item.name, item.category, item.location, item.description || ""].some((value) => value.toLowerCase().includes(q));
      return matchesQuery && (category === "ALL" || item.category === category) && (type === "ALL" || item.type === type);
    });
  }, [items, query, category, type]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="text-4xl font-bold text-slate-900">Browse Lost &amp; Found Items</h1>
      <p className="text-slate-500 mt-2">Find belongings reported by your campus community.</p>
      <div className="flex flex-col md:flex-row gap-4 mt-10">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, description, category, or location..." className="flex-1 min-w-0 bg-white border border-slate-400 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="bg-white border border-slate-400 rounded-lg px-4 py-3">
          <option value="ALL">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value as ItemType | "ALL")} className="bg-white border border-slate-400 rounded-lg px-4 py-3">
          <option value="ALL">All Items</option><option value="LOST">Lost</option><option value="FOUND">Found</option>
        </select>
      </div>

      {loading ? <p className="text-sm text-slate-500 mt-6">Loading items...</p> : error ? (
        <div className="bg-white border border-red-200 rounded-xl p-6 mt-6 text-red-700">{error}. Check that your backend is running.</div>
      ) : (
        <>
          <p className="text-sm text-slate-500 mt-6">Showing {filtered.length} of {items.length} active items</p>
          {filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center mt-6"><p className="font-semibold text-slate-900">No items match your search</p><p className="text-sm text-slate-500 mt-2">Try a different keyword or clear the filters.</p></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">{filtered.map((item) => <ItemCard key={item.id} item={item} />)}</div>
          )}
        </>
      )}
    </div>
  );
}

export default function ItemsPage() {
  return <Suspense fallback={<div className="max-w-6xl mx-auto px-6 py-12">Loading items...</div>}><BrowseItems /></Suspense>;
}
