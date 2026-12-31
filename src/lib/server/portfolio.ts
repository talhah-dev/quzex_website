import connectToDatabase from "@/lib/dbConnect";
import PortfolioCardModel from "@/models/PortfolioCard";
import type { PortfolioCardRecord } from "@/types";

export async function getPortfolioCardsServer(): Promise<PortfolioCardRecord[]> {
  try {
    await connectToDatabase();
    const categories = await PortfolioCardModel.distinct("category", { isActive: true, showOnHome: true });
    const batches = await Promise.all(categories.map(category =>
      PortfolioCardModel.find({ isActive: true, showOnHome: true, category })
        .sort({ priority: 1, createdAt: -1 }).limit(4).lean()
    ));
    return batches.flat().sort((a,b) => (a.priority ?? 0) - (b.priority ?? 0)).map((doc) => ({
      _id: doc._id.toString(),
      title: doc.title,
      image: doc.image,
      tags: doc.tags ?? [],
      category: doc.category,
      href: doc.href ?? "",
      priority: doc.priority ?? 0,
      showOnHome: doc.showOnHome ?? false,
      isActive: doc.isActive ?? true,
      createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
      updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : "",
    }));
  } catch (error) {
    console.error("Error fetching portfolio cards on server:", error);
    return [];
  }
}


function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getWorkPage(page: number, category = "", search = "") {
  await connectToDatabase();
  const pattern = new RegExp(escapeRegex(search.trim()), "i");
  const filters = {
    isActive: true,
    ...(category && category !== "All" ? { category } : {}),
    ...(search.trim() ? { $or: [{ title: pattern }, { category: pattern }, { tags: pattern }] } : {}),
  };
  const limit = 12;
  const [cards, totalItems, categories] = await Promise.all([
    PortfolioCardModel.find(filters).sort({ priority: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    PortfolioCardModel.countDocuments(filters),
    PortfolioCardModel.distinct("category", { isActive: true }),
  ]);
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  return {
    items: cards.map(card => ({ ...card, _id: card._id.toString() })),
    categories,
    homeVisibleCount: 0,
    pagination: { page, limit, totalItems, totalPages, hasNextPage: page < totalPages, hasPreviousPage: page > 1 },
  };
}
