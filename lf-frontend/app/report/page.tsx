"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createItem } from "@/lib/api";
import { CATEGORIES, type Category, type ItemType } from "@/lib/types";

const inputClass = "w-full border border-slate-400 rounded-lg px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-blue-500";

function ReportForm() {
  const searchParams = useSearchParams();
  const [type, setType] = useState<ItemType>(searchParams.get("type") === "FOUND" ? "FOUND" : "LOST");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setType(searchParams.get("type") === "FOUND" ? "FOUND" : "LOST");
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      await createItem({ type, name: name.trim(), category: category as Category, description: description.trim(), location: location.trim(), date });
      setMessage({ ok: true, text: "Your report has been saved successfully. Thank you for helping your community." });
      setName(""); setCategory(""); setDescription(""); setLocation(""); setDate("");
    } catch (error) {
      setMessage({ ok: false, text: error instanceof Error ? error.message : "Could not submit your report. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  const label = type === "LOST" ? "Lost" : "Found";

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <h1 className="text-4xl font-bold text-slate-900">Report an Item</h1>
      <p className="text-slate-500 mt-2">Help your community reconnect with lost belongings.</p>
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-3xl p-8 mt-10 space-y-6">
        <div>
          <p className="text-sm text-slate-700 mb-3">What would you like to report?</p>
          <div className="grid grid-cols-2 gap-4">
            {(["LOST", "FOUND"] as const).map((t) => (
              <button key={t} type="button" aria-pressed={type === t} onClick={() => { setType(t); setMessage(null); }} className={`py-4 rounded-xl border text-sm font-semibold ${type === t ? "bg-blue-50 border-blue-500 text-blue-800" : "bg-white border-slate-200 text-slate-900 hover:bg-slate-50"}`}>
                {t === "LOST" ? "I Lost Something" : "I Found Something"}
              </button>
            ))}
          </div>
        </div>
        <div><label htmlFor="name" className="block text-sm text-slate-700 mb-2">Item Name</label><input id="name" required maxLength={150} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Black wireless headphones" className={inputClass} /></div>
        <div><label htmlFor="category" className="block text-sm text-slate-700 mb-2">Category</label><select id="category" required value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}><option value="">Select a category</option>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
        <div><label htmlFor="description" className="block text-sm text-slate-700 mb-2">Description</label><textarea id="description" rows={4} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the item..." className={inputClass} /></div>
        <div><label htmlFor="location" className="block text-sm text-slate-700 mb-2">Location</label><input id="location" required maxLength={255} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Central Library" className={inputClass} /></div>
        <div><label htmlFor="date" className="block text-sm text-slate-700 mb-2">Date</label><input id="date" type="date" required max={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} /></div>
        {message && <p role="status" aria-live="polite" className={`text-sm font-medium ${message.ok ? "text-green-700" : "text-red-600"}`}>{message.text}</p>}
        <button type="submit" disabled={submitting} className="w-full bg-blue-900 text-white py-4 rounded-lg font-semibold hover:bg-blue-800 disabled:opacity-60">{submitting ? "Submitting..." : `Submit ${label} Report`}</button>
      </form>
    </div>
  );
}

export default function ReportPage() {
  return <Suspense fallback={<div className="max-w-xl mx-auto px-6 py-12">Loading report form...</div>}><ReportForm /></Suspense>;
}
