import { CATEGORY_EMOJI, type Item } from "@/lib/types";
import { formatDate } from "@/lib/api";

export default function ItemCard({ item }: { item: Item }) {
  const isFound = item.type === "FOUND";
  const isResolved = item.status === "RESOLVED";

  return (
    <article className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between gap-3">
        <span className="text-5xl" aria-hidden="true">
          {CATEGORY_EMOJI[item.category] || "📦"}
        </span>
        <div className="flex flex-wrap justify-end gap-2">
          <span className={`text-xs font-bold px-3 py-1 rounded-full ${isFound ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}>
            {item.type}
          </span>
          {isResolved && <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-600">RESOLVED</span>}
        </div>
      </div>

      <h2 className="font-bold text-lg mt-5 text-slate-900">{item.name}</h2>
      <p className="text-sm text-slate-500 mt-2">{item.category}</p>
      {item.description && <p className="text-sm text-slate-600 mt-3">{item.description}</p>}
      <p className="text-sm text-slate-600 mt-3">📍 {item.location}</p>
      <p className="text-xs text-slate-400 mt-3">Date: {formatDate(item.date)}</p>

      <div className="border-t border-slate-100 mt-5 pt-4">
        <span className={`text-sm font-semibold ${isResolved ? "text-slate-500" : isFound ? "text-green-700" : "text-orange-700"}`}>
          {isResolved ? "Report resolved" : isFound ? "Available for claiming" : "Looking for owner"}
        </span>
      </div>
    </article>
  );
}
