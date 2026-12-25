"use client";

import * as React from "react";
import type { CategoryType } from "@prisma/client";
import { Lock, Pencil, Plus, Search, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { FinanceIcon } from "@/components/shared/finance-icon";
import { StatCardsSkeleton } from "@/components/shared/loading-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { deleteCategoryApi, fetchCategories } from "@/features/categories/api";
import { CategoryFormDialog } from "@/features/categories/components/CategoryFormDialog";
import type { CategoryDto } from "@/server/services/category.service";

export function CategoryList() {
  const [categories, setCategories] = React.useState<CategoryDto[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<CategoryType>("EXPENSE");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] =
    React.useState<CategoryDto | null>(null);
  const [deletingCategory, setDeletingCategory] =
    React.useState<CategoryDto | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const refreshCategories = React.useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
    setReloadKey((k) => k + 1);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    fetchCategories()
      .then((data) => {
        if (!cancelled) {
          setCategories(data);
          setErrorMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "ไม่สามารถโหลดรายการหมวดหมู่ได้"
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const expenseCategories = React.useMemo(
    () => categories.filter((c) => c.type === "EXPENSE"),
    [categories]
  );

  const incomeCategories = React.useMemo(
    () => categories.filter((c) => c.type === "INCOME"),
    [categories]
  );

  function filterBySearch(items: CategoryDto[]): CategoryDto[] {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.name.toLowerCase().includes(q));
  }

  function handleCreateClick() {
    setEditingCategory(null);
    setFormOpen(true);
  }

  function handleEditClick(category: CategoryDto) {
    setEditingCategory(category);
    setFormOpen(true);
  }

  async function handleConfirmDelete() {
    if (!deletingCategory) return;
    setIsDeleting(true);
    try {
      const result = await deleteCategoryApi(deletingCategory.id);
      toast.success(
        result.mode === "deactivated"
          ? `ปิดใช้งานหมวดหมู่ "${deletingCategory.name}" แล้ว (ประวัติธุรกรรมเดิมยังคงอยู่)`
          : `ลบหมวดหมู่ "${deletingCategory.name}" เรียบร้อยแล้ว`
      );
      setDeletingCategory(null);
      refreshCategories();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ไม่สามารถลบหมวดหมู่ได้"
      );
    } finally {
      setIsDeleting(false);
    }
  }

  function renderCategoryGrid(items: CategoryDto[]) {
    const filtered = filterBySearch(items);
    const customItems = filtered.filter((c) => !c.isSystem);
    const systemItems = filtered.filter((c) => c.isSystem);

    if (filtered.length === 0) {
      return (
        <EmptyState
          icon={Tags}
          title={
            items.length === 0
              ? "ยังไม่มีหมวดหมู่ในประเภทนี้"
              : "ไม่พบหมวดหมู่ที่ตรงกับการค้นหา"
          }
          description={
            items.length === 0
              ? "เพิ่มหมวดหมู่ส่วนตัวเพื่อจัดกลุ่มรายการธุรกรรมของคุณ"
              : "ลองเปลี่ยนคำค้นหาหรือเพิ่มหมวดหมู่ใหม่"
          }
          actionLabel="เพิ่มหมวดหมู่ใหม่"
          onAction={handleCreateClick}
        />
      );
    }

    return (
      <div className="space-y-6">
        {customItems.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">
                หมวดหมู่ที่กำหนดเอง ({customItems.length})
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {customItems.map((category) => (
                <CategoryItemCard
                  key={category.id}
                  category={category}
                  onEdit={handleEditClick}
                  onDelete={(cat) => setDeletingCategory(cat)}
                />
              ))}
            </div>
          </section>
        )}

        {systemItems.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-muted-foreground">
                หมวดหมู่เริ่มต้นของระบบ ({systemItems.length})
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {systemItems.map((category) => (
                <CategoryItemCard
                  key={category.id}
                  category={category}
                  onEdit={handleEditClick}
                  onDelete={(cat) => setDeletingCategory(cat)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="หมวดหมู่รายรับ-รายจ่าย"
        description="จัดการหมวดหมู่ระบบและหมวดหมู่ที่กำหนดเองสำหรับจัดกลุ่มธุรกรรม"
        actions={
          <Button type="button" onClick={handleCreateClick}>
            <Plus className="mr-2 size-4" aria-hidden="true" />
            เพิ่มหมวดหมู่
          </Button>
        }
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as CategoryType)}
        className="space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="EXPENSE">
              รายจ่าย ({expenseCategories.length})
            </TabsTrigger>
            <TabsTrigger value="INCOME">
              รายรับ ({incomeCategories.length})
            </TabsTrigger>
          </TabsList>

          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อหมวดหมู่..."
              className="pl-9"
              aria-label="ค้นหาชื่อหมวดหมู่"
            />
          </div>
        </div>

        {isLoading ? (
          <StatCardsSkeleton count={6} />
        ) : errorMessage ? (
          <ErrorState message={errorMessage} onRetry={refreshCategories} />
        ) : (
          <>
            <TabsContent value="EXPENSE" className="mt-0">
              {renderCategoryGrid(expenseCategories)}
            </TabsContent>
            <TabsContent value="INCOME" className="mt-0">
              {renderCategoryGrid(incomeCategories)}
            </TabsContent>
          </>
        )}
      </Tabs>

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        defaultType={activeTab}
        category={editingCategory}
        onSaved={refreshCategories}
      />

      <ConfirmationDialog
        open={Boolean(deletingCategory)}
        onOpenChange={(open) => {
          if (!open) setDeletingCategory(null);
        }}
        title="ยืนยันการลบหมวดหมู่"
        description={
          deletingCategory
            ? `คุณต้องการลบหมวดหมู่ "${deletingCategory.name}" ใช่หรือไม่? หากหมวดหมู่นี้เคยถูกใช้งานในรายการธุรกรรมแล้ว ระบบจะปิดใช้งานแทนเพื่อรักษาประวัติเดิม`
            : ""
        }
        confirmLabel="ลบหมวดหมู่"
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

interface CategoryItemCardProps {
  category: CategoryDto;
  onEdit: (category: CategoryDto) => void;
  onDelete: (category: CategoryDto) => void;
}

function CategoryItemCard({
  category,
  onEdit,
  onDelete,
}: CategoryItemCardProps) {
  const accentColor =
    category.color || (category.type === "INCOME" ? "#16A34A" : "#DC2626");

  return (
    <Card className="transition-shadow hover:shadow-sm">
      <CardContent className="flex items-center justify-between gap-3 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-lg text-white shadow-xs"
            style={{ backgroundColor: accentColor }}
          >
            <FinanceIcon name={category.icon || "tag"} className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {category.name}
            </p>
            <div className="mt-1 flex items-center gap-1.5">
              {category.isSystem ? (
                <Badge
                  variant="secondary"
                  className="gap-1 px-1.5 py-0 text-[11px] font-normal"
                >
                  <Lock className="size-2.5" aria-hidden="true" />
                  หมวดหมู่ระบบ
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="px-1.5 py-0 text-[11px] font-normal"
                >
                  กำหนดเอง
                </Badge>
              )}
            </div>
          </div>
        </div>

        {!category.isSystem && (
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`แก้ไขหมวดหมู่ ${category.name}`}
              onClick={() => onEdit(category)}
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-destructive"
              aria-label={`ลบหมวดหมู่ ${category.name}`}
              onClick={() => onDelete(category)}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
