export type ItemType = "LOST" | "FOUND";
export type ItemStatus = "ACTIVE" | "RESOLVED";

export const CATEGORIES = [
  "Electronics",
  "Bags",
  "Accessories",
  "Books",
  "Clothing",
  "Documents",
  "Keys",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Item {
  id: string;
  name: string;
  category: Category;
  description?: string;
  location: string;
  date: string;
  type: ItemType;
  status?: ItemStatus;
  createdAt?: string;
}

export type NewItem = Omit<Item, "id" | "status" | "createdAt">;

export const CATEGORY_EMOJI: Record<Category, string> = {
  Electronics: "🎧",
  Bags: "🎒",
  Accessories: "🥤",
  Books: "📚",
  Clothing: "🧥",
  Documents: "📄",
  Keys: "🔑",
  Other: "📦",
};
