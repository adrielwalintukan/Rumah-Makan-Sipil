"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  FolderCog,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CategoryDialog } from "@/components/admin/menu/category-dialog";
import { toast } from "@/components/ui/toast";
import { MenuPhoto } from "@/components/pelanggan/menu-photo";
import { formatRupiah } from "@/lib/format";
import { getMenuPhotoUrl } from "@/lib/storage";
import { cn } from "@/lib/utils";

export interface AdminMenuItem {
  id: string;
  category_id: string;
  name: string;
  description?: string | null;
  price: number;
  image_path?: string | null;
  is_available: boolean;
  /** Menu unggulan: tampil di banner pelanggan (Issue #63). */
  is_featured?: boolean;
  is_active: boolean;
  sort_order: number;
  category?: {
    id: string;
    name: string;
  } | null;
}

export interface AdminCategoryItem {
  id: string;
  name: string;
  sort_order: number;
}

export interface MenuManagementViewProps {
  initialCategories: AdminCategoryItem[];
  initialMenuItems: AdminMenuItem[];
}

export function MenuManagementView({
  initialCategories,
  initialMenuItems,
}: MenuManagementViewProps) {
  const router = useRouter();

  const [categories, setCategories] =
    React.useState<AdminCategoryItem[]>(initialCategories);
  const [menuItems, setMenuItems] =
    React.useState<AdminMenuItem[]>(initialMenuItems);

  const [selectedCategoryId, setSelectedCategoryId] =
    React.useState<string>("all");
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] =
    React.useState<boolean>(false);

  const [deletingItem, setDeletingItem] = React.useState<AdminMenuItem | null>(
    null
  );
  const [isDeleting, setIsDeleting] = React.useState<boolean>(false);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  const [isReordering, setIsReordering] = React.useState<boolean>(false);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  // Sinkronkan state jika props server berubah (sesuai rekomendasi React untuk render-based adjustment)
  const [prevInitialCategories, setPrevInitialCategories] =
    React.useState(initialCategories);
  if (prevInitialCategories !== initialCategories) {
    setPrevInitialCategories(initialCategories);
    setCategories(initialCategories);
  }

  const [prevInitialMenuItems, setPrevInitialMenuItems] =
    React.useState(initialMenuItems);
  if (prevInitialMenuItems !== initialMenuItems) {
    setPrevInitialMenuItems(initialMenuItems);
    setMenuItems(initialMenuItems);
  }

  // Jika kategori yang dipilih tidak ada di categories, fallback ke "all"
  const activeCategoryId =
    selectedCategoryId !== "all" &&
    !categories.some((c) => c.id === selectedCategoryId)
      ? "all"
      : selectedCategoryId;

  // Urutan kategori berdasarkan sort_order lalu nama
  const sortedCategories = React.useMemo(() => {
    return [...categories].sort(
      (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)
    );
  }, [categories]);

  // Hitung jumlah menu per kategori
  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    menuItems.forEach((item) => {
      counts[item.category_id] = (counts[item.category_id] || 0) + 1;
    });
    return counts;
  }, [menuItems]);

  // Urutkan menu items berdasarkan kategori (sort_order), lalu sort_order item, lalu nama
  const sortedMenuItems = React.useMemo(() => {
    const catOrderMap = new Map<string, number>();
    sortedCategories.forEach((cat, idx) => {
      catOrderMap.set(cat.id, cat.sort_order ?? idx);
    });

    return [...menuItems].sort((a, b) => {
      const catOrderA = catOrderMap.get(a.category_id) ?? 9999;
      const catOrderB = catOrderMap.get(b.category_id) ?? 9999;
      if (catOrderA !== catOrderB) {
        return catOrderA - catOrderB;
      }
      if (a.sort_order !== b.sort_order) {
        return a.sort_order - b.sort_order;
      }
      return a.name.localeCompare(b.name);
    });
  }, [menuItems, sortedCategories]);

  // Filter daftar menu sesuai kategori aktif
  const filteredMenuItems = React.useMemo(() => {
    if (activeCategoryId === "all") {
      return sortedMenuItems;
    }
    return sortedMenuItems.filter(
      (item) => item.category_id === activeCategoryId
    );
  }, [sortedMenuItems, activeCategoryId]);

  // Re-fetch kategori dan menu ketika dialog kategori ditutup dengan perubahan
  const handleCategoriesUpdated = async () => {
    try {
      const [catRes, menuRes] = await Promise.all([
        fetch("/api/admin/categories"),
        fetch("/api/admin/menu"),
      ]);

      if (catRes.ok) {
        const catJson = await catRes.json();
        if (Array.isArray(catJson.data)) {
          setCategories(catJson.data);
        }
      }

      if (menuRes.ok) {
        const menuJson = await menuRes.json();
        if (Array.isArray(menuJson.data)) {
          setMenuItems(menuJson.data);
        }
      }
    } catch {
      // router.refresh fallback
    }
    router.refresh();
  };

  // Quick Toggle Habis (Optimistic Update)
  const handleToggleAvailability = async (item: AdminMenuItem) => {
    if (togglingId === item.id) return;
    setActionError(null);

    const previousAvailable = item.is_available;
    const newAvailable = !previousAvailable;

    // Optimistic update
    setMenuItems((prev) =>
      prev.map((m) =>
        m.id === item.id ? { ...m, is_available: newAvailable } : m
      )
    );
    setTogglingId(item.id);

    try {
      const res = await fetch(`/api/admin/menu/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_available: newAvailable }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error || "Gagal memperbarui status ketersediaan menu."
        );
      }

      router.refresh();
    } catch (err) {
      // Revert jika gagal
      setMenuItems((prev) =>
        prev.map((m) =>
          m.id === item.id ? { ...m, is_available: previousAvailable } : m
        )
      );
      const message =
        err instanceof Error
          ? err.message
          : "Gagal memperbarui status ketersediaan menu.";
      setActionError(message);
    } finally {
      setTogglingId(null);
    }
  };

  // Quick Toggle Menu Unggulan / banner (Optimistic Update, pola sama dengan toggle Habis)
  const handleToggleFeatured = async (item: AdminMenuItem) => {
    if (togglingId === item.id) return;
    setActionError(null);

    const previousFeatured = item.is_featured ?? false;
    const newFeatured = !previousFeatured;

    setMenuItems((prev) =>
      prev.map((m) => (m.id === item.id ? { ...m, is_featured: newFeatured } : m))
    );
    setTogglingId(item.id);

    try {
      const res = await fetch(`/api/admin/menu/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_featured: newFeatured }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal memperbarui menu unggulan.");
      }

      router.refresh();
    } catch (err) {
      setMenuItems((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, is_featured: previousFeatured } : m))
      );
      setActionError(err instanceof Error ? err.message : "Gagal memperbarui menu unggulan.");
    } finally {
      setTogglingId(null);
    }
  };

  // Urutan Naik / Turun Menu dalam Kategori yang Sama
  const handleMoveItem = async (
    item: AdminMenuItem,
    direction: "up" | "down"
  ) => {
    if (isReordering) return;
    setActionError(null);

    // Kumpulkan seluruh item aktif di kategori yang sama, terurut
    const categoryItems = sortedMenuItems.filter(
      (m) => m.category_id === item.category_id
    );
    const currentIndex = categoryItems.findIndex((m) => m.id === item.id);
    if (currentIndex === -1) return;

    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= categoryItems.length) return;

    const previousMenuItems = [...menuItems];

    // Reorder array dalam kategori ini
    const reorderedCatItems = [...categoryItems];
    const [moved] = reorderedCatItems.splice(currentIndex, 1);
    reorderedCatItems.splice(targetIndex, 0, moved);

    // Petakan sort_order baru
    const updatedOrders = new Map<string, number>();
    reorderedCatItems.forEach((m, idx) => {
      updatedOrders.set(m.id, idx);
    });

    // Optimistic update
    setMenuItems((prev) =>
      prev.map((m) =>
        updatedOrders.has(m.id)
          ? { ...m, sort_order: updatedOrders.get(m.id)! }
          : m
      )
    );

    setIsReordering(true);

    try {
      const payload = {
        items: reorderedCatItems.map((m, idx) => ({
          id: m.id,
          sort_order: idx,
        })),
      };

      const res = await fetch("/api/admin/menu", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengubah urutan menu.");
      }

      router.refresh();
    } catch (err) {
      // Revert jika gagal
      setMenuItems(previousMenuItems);
      const message =
        err instanceof Error ? err.message : "Gagal mengubah urutan menu.";
      setActionError(message);
    } finally {
      setIsReordering(false);
    }
  };

  // Soft Delete Menu
  const handleConfirmDelete = async () => {
    if (!deletingItem || isDeleting) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const res = await fetch(`/api/admin/menu/${deletingItem.id}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghapus menu.");
      }

      // Hapus dari state lokal langsung
      const deletedName = deletingItem.name;
      setMenuItems((prev) => prev.filter((m) => m.id !== deletingItem.id));
      setDeletingItem(null);
      toast({
        title: "Menu dihapus",
        description: `Menu "${deletedName}" berhasil dihapus.`,
        variant: "success",
      });
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Gagal menghapus menu.";
      setDeleteError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const selectedCategoryName =
    activeCategoryId === "all"
      ? "Semua"
      : categories.find((c) => c.id === activeCategoryId)?.name ?? "Kategori";

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header & Toolbar */}
      <div className="flex flex-col gap-4 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-green-900">
            Kelola Menu
          </h1>
          <p className="mt-1 text-sm text-ink-600">
            Tambah, ubah harga, foto, dan status ketersediaan menu.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0 sm:flex-nowrap">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setIsCategoryDialogOpen(true)}
            className="min-h-[44px] flex-1 sm:flex-none gap-2 font-semibold"
          >
            <FolderCog className="size-4 shrink-0" aria-hidden />
            <span>Kelola Kategori</span>
          </Button>
          <Button
            asChild
            className="min-h-[44px] flex-1 sm:flex-none gap-2 font-semibold"
          >
            <Link href="/admin/menu/baru">
              <Plus className="size-4 shrink-0" aria-hidden />
              <span>Tambah Menu</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Global Action Error Alert */}
      {actionError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-lg border border-danger/30 bg-danger-bg/40 p-3.5 text-sm font-medium text-danger"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="size-5 shrink-0 mt-0.5" aria-hidden />
            <span className="leading-snug">{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded p-1 text-danger hover:bg-danger-bg/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
            aria-label="Tutup notifikasi error"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}

      {/* Kategori Tabs / Pills */}
      {categories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar sm:flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedCategoryId("all")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold min-h-[44px] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700",
              activeCategoryId === "all"
                ? "bg-green-700 text-white shadow-xs"
                : "border border-line bg-card text-ink-600 hover:bg-cream-100 hover:text-ink-900"
            )}
            aria-pressed={activeCategoryId === "all"}
          >
            <span>Semua</span>
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-xs font-bold",
                activeCategoryId === "all"
                  ? "bg-white/20 text-white"
                  : "bg-cream-100 text-ink-600"
              )}
            >
              {menuItems.length}
            </span>
          </button>

          {sortedCategories.map((cat) => {
            const count = categoryCounts[cat.id] || 0;
            const isSelected = activeCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold min-h-[44px] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700",
                  isSelected
                    ? "bg-green-700 text-white shadow-xs"
                    : "border border-line bg-card text-ink-600 hover:bg-cream-100 hover:text-ink-900"
                )}
                aria-pressed={isSelected}
              >
                <span>{cat.name}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-xs font-bold",
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-cream-100 text-ink-600"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Daftar Menu Items / Empty State */}
      {categories.length === 0 ? (
        /* Empty State: Belum ada kategori */
        <div className="rounded-xl border border-line bg-card p-8 text-center shadow-xs">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-cream-100 text-green-800">
            <FolderCog className="size-6" aria-hidden />
          </div>
          <h2 className="font-display text-lg font-bold text-ink-900">
            Belum Ada Kategori Menu
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-600">
            Buat kategori terlebih dahulu untuk mulai menambahkan dan mengelompokkan
            menu makanan atau minuman.
          </p>
          <div className="mt-5">
            <Button
              type="button"
              variant="default"
              onClick={() => setIsCategoryDialogOpen(true)}
              className="min-h-[44px] font-semibold gap-2"
            >
              <FolderCog className="size-4 shrink-0" aria-hidden />
              <span>Kelola Kategori</span>
            </Button>
          </div>
        </div>
      ) : menuItems.length === 0 ? (
        /* Empty State: Belum ada menu sama sekali */
        <div className="rounded-xl border border-line bg-card p-8 text-center shadow-xs">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-cream-100 text-green-800">
            <UtensilsCrossed className="size-6" aria-hidden />
          </div>
          <h2 className="font-display text-lg font-bold text-ink-900">
            Belum Ada Menu
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-600">
            Daftar menu masih kosong. Tambahkan menu pertama Anda agar pelanggan
            dapat mulai memesan makanan atau minuman.
          </p>
          <div className="mt-5">
            <Button asChild className="min-h-[44px] font-semibold gap-2">
              <Link href="/admin/menu/baru">
                <Plus className="size-4 shrink-0" aria-hidden />
                <span>Tambah Menu</span>
              </Link>
            </Button>
          </div>
        </div>
      ) : filteredMenuItems.length === 0 ? (
        /* Empty State: Kategori aktif tidak punya menu */
        <div className="rounded-xl border border-line bg-card p-8 text-center shadow-xs">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-cream-100 text-green-800">
            <UtensilsCrossed className="size-6" aria-hidden />
          </div>
          <h2 className="font-display text-lg font-bold text-ink-900">
            Belum Ada Menu di Kategori &quot;{selectedCategoryName}&quot;
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-600">
            Tambahkan menu baru ke kategori ini atau pilih tab kategori lain.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelectedCategoryId("all")}
              className="min-h-[44px]"
            >
              Lihat Semua Menu
            </Button>
            <Button asChild className="min-h-[44px] font-semibold gap-2">
              <Link href="/admin/menu/baru">
                <Plus className="size-4 shrink-0" aria-hidden />
                <span>Tambah Menu</span>
              </Link>
            </Button>
          </div>
        </div>
      ) : (
        /* List Menu Items */
        <div className="flex flex-col gap-3">
          {filteredMenuItems.map((item) => {
            // Posisi item dalam kategori untuk menentukan disable Up / Down
            const categoryItems = sortedMenuItems.filter(
              (m) => m.category_id === item.category_id
            );
            const itemCatIndex = categoryItems.findIndex(
              (m) => m.id === item.id
            );
            const isFirstInCategory = itemCatIndex <= 0;
            const isLastInCategory =
              itemCatIndex === categoryItems.length - 1;

            const imageUrl = getMenuPhotoUrl(item.image_path);
            const categoryName = item.category?.name ?? "";
            const isToggling = togglingId === item.id;

            return (
              <div
                key={item.id}
                data-testid="admin-menu-card"
                className={cn(
                  "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 rounded-2xl border border-line p-3 shadow-card sm:p-4 xl:grid-cols-[auto_minmax(0,1fr)_auto_auto] xl:gap-x-4",
                  item.is_available ? "bg-card" : "bg-cream-50"
                )}
              >
                {/* Foto (abu-abu saat habis) */}
                <div
                  className={cn(
                    "size-16 shrink-0 overflow-hidden rounded-xl border border-line/60 sm:size-[4.5rem]",
                    !item.is_available && "grayscale"
                  )}
                >
                  <MenuPhoto
                    name={item.name}
                    imageUrl={imageUrl}
                    category={categoryName}
                    sizes="72px"
                    className="size-full"
                  />
                </div>

                {/* Nama, kategori, harga, deskripsi */}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h2
                      className={cn(
                        "text-base leading-snug font-semibold break-words",
                        item.is_available ? "text-ink-900" : "text-ink-600"
                      )}
                    >
                      {item.name}
                    </h2>
                    {categoryName && (
                      <span className="rounded-md bg-cream-100 px-2 py-0.5 text-xs font-medium text-ink-600">
                        {categoryName}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm font-bold text-brown-700 tabular-nums">
                    {formatRupiah(item.price)}
                  </p>
                  {item.description && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-ink-600">{item.description}</p>
                  )}
                </div>

                {/* Urutan naik / turun: bertumpuk di HP, berjajar di desktop lebar */}
                <div className="col-start-3 row-start-1 flex flex-col xl:col-start-4 xl:flex-row">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-ink-600 hover:bg-cream-100 hover:text-ink-900 disabled:opacity-30"
                    onClick={() => handleMoveItem(item, "up")}
                    disabled={isFirstInCategory || isReordering}
                    aria-label={`Pindahkan menu ${item.name} ke atas`}
                  >
                    <ArrowUp className="size-4" aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-ink-600 hover:bg-cream-100 hover:text-ink-900 disabled:opacity-30"
                    onClick={() => handleMoveItem(item, "down")}
                    disabled={isLastInCategory || isReordering}
                    aria-label={`Pindahkan menu ${item.name} ke bawah`}
                  >
                    <ArrowDown className="size-4" aria-hidden />
                  </Button>
                </div>

                {/* Aksi: ketersediaan, banner, ubah, hapus */}
                <div className="col-span-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-3 sm:gap-2 xl:col-span-1 xl:col-start-3 xl:row-start-1 xl:border-0 xl:pt-0">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.is_available}
                    disabled={isToggling}
                    onClick={() => handleToggleAvailability(item)}
                    aria-label={`Status ketersediaan ${item.name}: ${item.is_available ? "Tersedia" : "Habis"}`}
                    className={cn(
                      "inline-flex h-11 items-center gap-2 rounded-full border pr-1.5 pl-3 text-sm font-semibold transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 disabled:cursor-not-allowed disabled:opacity-50",
                      item.is_available
                        ? "border-success/25 bg-success-bg text-success hover:bg-green-100"
                        : "border-line bg-muted-status-bg text-muted-status hover:bg-cream-200"
                    )}
                  >
                    <span className="min-w-[4.25rem] text-left">{item.is_available ? "Tersedia" : "Habis"}</span>
                    <span
                      aria-hidden
                      className={cn(
                        "relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors duration-200 motion-reduce:transition-none",
                        item.is_available ? "bg-green-700" : "bg-ink-600/35"
                      )}
                    >
                      {isToggling ? (
                        <Loader2 className="mx-auto size-3.5 animate-spin text-white" />
                      ) : (
                        <span
                          className={cn(
                            "inline-block size-5 rounded-full bg-white shadow-xs transition-transform duration-200 motion-reduce:transition-none",
                            item.is_available ? "translate-x-[1.125rem]" : "translate-x-0.5"
                          )}
                        />
                      )}
                    </span>
                  </button>

                  {/* Menu unggulan (banner pelanggan) */}
                  <button
                    type="button"
                    aria-pressed={item.is_featured ?? false}
                    disabled={isToggling}
                    onClick={() => handleToggleFeatured(item)}
                    aria-label={`Tampilkan ${item.name} di banner`}
                    title={item.is_featured ? "Tampil di banner pelanggan" : "Tampilkan di banner pelanggan"}
                    className={cn(
                      "inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 disabled:cursor-not-allowed disabled:opacity-50",
                      item.is_featured
                        ? "border-brown-500/40 bg-brown-100 text-brown-700 hover:bg-brown-100/70"
                        : "border-line bg-card text-ink-600 hover:bg-cream-100 hover:text-ink-900"
                    )}
                  >
                    <Star className={cn("size-4 shrink-0", item.is_featured && "fill-current")} aria-hidden />
                    <span className="hidden sm:inline">Banner</span>
                  </button>

                  <div className="ml-auto flex items-center gap-1">
                    <Button
                      variant="outline"
                      asChild
                      className="h-11 min-w-11 rounded-full px-3 text-sm text-ink-900 hover:text-green-800 has-[>svg]:px-3 sm:px-4 sm:has-[>svg]:px-4"
                    >
                      {/* Di HP hanya ikon; nama aksesibel tetap diawali teks tombol ("Ubah"). */}
                      <Link href={`/admin/menu/${item.id}`} aria-label={`Ubah ${item.name}`}>
                        <Pencil className="size-4" aria-hidden />
                        <span className="hidden sm:inline">Ubah</span>
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setDeleteError(null);
                        setDeletingItem(item);
                      }}
                      className="h-11 min-w-11 rounded-full px-3 text-sm text-danger hover:bg-danger-bg hover:text-danger focus-visible:ring-danger"
                      aria-label={`Hapus menu ${item.name}`}
                    >
                      <Trash2 className="size-4" aria-hidden />
                      <span className="hidden sm:inline">Hapus</span>
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dialog Konfirmasi Hapus Lunak */}
      <Dialog
        open={!!deletingItem}
        onOpenChange={(open) => !open && !isDeleting && setDeletingItem(null)}
      >
        <DialogContent
          showCloseButton={!isDeleting}
          className="p-4 sm:max-w-md sm:p-6"
        >
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-ink-900">
              Hapus Menu {deletingItem?.name}?
            </DialogTitle>
            <DialogDescription className="mt-2 text-sm text-ink-600 leading-relaxed">
              Menu ini akan disembunyikan dari daftar pelanggan. Riwayat pesanan
              yang menggunakan menu ini tetap aman dan tidak akan terhapus.
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger-bg/40 p-3 text-sm font-medium text-danger"
            >
              <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden />
              <span>{deleteError}</span>
            </div>
          )}

          <DialogFooter className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeletingItem(null)}
              className="min-h-[44px]"
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="min-h-[44px] gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  <span>Menghapus...</span>
                </>
              ) : (
                <span>Hapus Menu</span>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Category Management Dialog */}
      <CategoryDialog
        isOpen={isCategoryDialogOpen}
        onClose={() => setIsCategoryDialogOpen(false)}
        categories={categories}
        onCategoriesUpdated={handleCategoriesUpdated}
      />
    </div>
  );
}
