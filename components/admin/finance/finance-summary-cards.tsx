import { TrendingUp, TrendingDown, ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { CashbookSummary } from "@/lib/admin-finance";

interface FinanceSummaryCardsProps {
  summary: CashbookSummary;
}

/**
 * Tiga kartu ringkasan kas. 1 kolom di HP, 2 kolom di tablet (laba kotor melebar), 3 kolom di ≥ 1280 px,
 * agar nominal jutaan tidak keluar dari kartu saat sidebar tampil.
 */
export function FinanceSummaryCards({ summary }: FinanceSummaryCardsProps) {
  const isSurplus = summary.grossProfit > 0;
  const isDeficit = summary.grossProfit < 0;

  const profitTone = isSurplus
    ? { chip: "bg-success-bg text-success", amount: "text-success", label: "Surplus", Icon: TrendingUp }
    : isDeficit
      ? { chip: "bg-danger-bg text-danger", amount: "text-danger", label: "Defisit", Icon: TrendingDown }
      : { chip: "bg-muted-status-bg text-muted-status", amount: "text-ink-900", label: "Impas", Icon: Minus };

  const card = "flex min-w-0 flex-col gap-3 rounded-lg border border-line bg-card p-4 shadow-card sm:p-5";
  const amount = "font-display text-2xl leading-tight font-bold break-words tabular-nums lg:text-[1.75rem]";

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
      {/* 1. Total Pemasukan */}
      <div className={card}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-ink-600">Total Pemasukan</span>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success-bg text-success">
            <ArrowUpRight className="size-5" aria-hidden="true" />
          </span>
        </div>
        <div className="min-w-0">
          <div className={`${amount} text-green-900`}>{formatRupiah(summary.totalIncome)}</div>
          <p className="mt-1 text-xs text-ink-600">Omzet pesanan lunas non-batal</p>
        </div>
      </div>

      {/* 2. Total Pengeluaran */}
      <div className={card}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-ink-600">Total Pengeluaran</span>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-danger-bg text-danger">
            <ArrowDownRight className="size-5" aria-hidden="true" />
          </span>
        </div>
        <div className="min-w-0">
          <div className={`${amount} text-danger`}>{formatRupiah(summary.totalExpense)}</div>
          <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-medium text-ink-600">
            <span className="rounded-full bg-cream-100 px-2 py-0.5">
              {`Bahan: ${formatRupiah(summary.expenseByCategory.bahan)}`}
            </span>
            <span className="rounded-full bg-cream-100 px-2 py-0.5">
              {`Operasional: ${formatRupiah(summary.expenseByCategory.operasional)}`}
            </span>
            <span className="rounded-full bg-cream-100 px-2 py-0.5">
              {`Lainnya: ${formatRupiah(summary.expenseByCategory.lainnya)}`}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Laba Kotor */}
      <div className={`${card} sm:col-span-2 xl:col-span-1`}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-ink-600">Laba Kotor</span>
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${profitTone.chip}`}>
            <profitTone.Icon className="size-3.5" aria-hidden="true" />
            <span>{profitTone.label}</span>
          </span>
        </div>
        <div className="min-w-0">
          <div className={`${amount} ${profitTone.amount}`}>
            {isSurplus ? `+${formatRupiah(summary.grossProfit)}` : formatRupiah(summary.grossProfit)}
          </div>
          <p className="mt-1 text-xs text-ink-600">Pemasukan dikurangi pengeluaran operasional</p>
        </div>
      </div>
    </div>
  );
}
