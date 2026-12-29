"use client";

import { CategoriesView } from "@/components/master-data/categories-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function CategoriesPage() {
  const {
    getSectionRows,
    packageCountsByCategory,
    loading,
    error,
    openCreateDialog,
    openEditDialog,
    deleteRecordByRow,
  } = useAdmin();

  return (
    <CategoriesView
      rows={getSectionRows("Kategori")}
      packageCountsByCategory={packageCountsByCategory}
      loading={loading}
      error={error}
      onAddCategory={() => openCreateDialog("Kategori")}
      onEdit={openEditDialog}
      onDelete={(row) => void deleteRecordByRow(row)}
    />
  );
}
