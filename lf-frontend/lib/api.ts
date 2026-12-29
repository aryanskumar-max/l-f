import type { Item, NewItem, ItemStatus, ItemType } from "./types";
import { getOwnerToken } from "./owner";

// Set NEXT_PUBLIC_API_URL in .env.local. Do not include a trailing slash.
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

type ApiReport = {
  id: number | string;
  report_type: "lost" | "found";
  item_name: string;
  category: Item["category"];
  description: string | null;
  location: string;
  item_date: string;
  status: "active" | "resolved";
  created_at?: string;
};

function mapReport(report: ApiReport): Item {
  return {
    id: String(report.id),
    type: report.report_type.toUpperCase() as ItemType,
    name: report.item_name,
    category: report.category,
    description: report.description || "",
    location: report.location,
    date: String(report.item_date).slice(0, 10),
    status: report.status.toUpperCase() as ItemStatus,
    createdAt: report.created_at,
  };
}

async function readError(response: Response): Promise<string> {
  try {
    const body = await response.json();
    return body.message || `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export async function getItems(options: {
  search?: string;
  type?: ItemType | "ALL";
  category?: string;
  limit?: number;
} = {}): Promise<Item[]> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.type && options.type !== "ALL") params.set("type", options.type.toLowerCase());
  if (options.category && options.category !== "ALL") params.set("category", options.category);
  if (options.limit) params.set("limit", String(options.limit));

  const suffix = params.toString() ? `?${params.toString()}` : "";
  const response = await fetch(`${API_URL}/reports${suffix}`, { cache: "no-store" });
  if (!response.ok) throw new Error(await readError(response));

  const body: { reports: ApiReport[] } = await response.json();
  return body.reports.map(mapReport);
}

export async function createItem(input: NewItem): Promise<Item> {
  const response = await fetch(`${API_URL}/reports`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-owner-token": getOwnerToken(),
    },
    body: JSON.stringify({
      report_type: input.type.toLowerCase(),
      item_name: input.name,
      category: input.category,
      description: input.description || "",
      location: input.location,
      item_date: input.date,
    }),
  });

  if (!response.ok) throw new Error(await readError(response));
  const body = await response.json();
  return {
    ...input,
    id: String(body.reportId),
    status: "ACTIVE",
  };
}

export async function getMyItems(): Promise<Item[]> {
  const response = await fetch(`${API_URL}/reports/mine`, {
    cache: "no-store",
    headers: { "x-owner-token": getOwnerToken() },
  });
  if (!response.ok) throw new Error(await readError(response));
  const body: { reports: ApiReport[] } = await response.json();
  return body.reports.map(mapReport);
}

export async function resolveItem(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/reports/${encodeURIComponent(id)}/resolve`, {
    method: "PATCH",
    headers: { "x-owner-token": getOwnerToken() },
  });
  if (!response.ok) throw new Error(await readError(response));
}

export function formatDate(iso: string): string {
  // Parse date-only strings in UTC to avoid a one-day timezone shift.
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
