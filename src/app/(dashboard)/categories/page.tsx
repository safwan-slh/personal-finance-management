import type { Metadata } from "next";
import { CategoryList } from "@/features/categories/components/CategoryList";

export const metadata: Metadata = {
  title: "หมวดหมู่",
};

export default function CategoriesPage() {
  return <CategoryList />;
}
