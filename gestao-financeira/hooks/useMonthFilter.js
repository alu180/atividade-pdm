import { useMemo, useState } from "react";

/**
 * Hook reutilizável de filtro por mês/ano.
 *
 * Inicializa com o mês e ano correntes e expõe:
 *  - `month` / `year`       — estado atual (mês 0-indexed)
 *  - `prev` / `next`        — navegação entre meses com as setas
 *  - `setFilter(m, y)`      — define mês e ano diretamente (usado pelo picker)
 *  - `filtered`             — transações do mês/ano selecionado
 *
 * @param {Array<{ date: string|Date }>} transactions
 * @returns {{ month: number, year: number, filtered: Array, prev: () => void, next: () => void, setFilter: (m: number, y: number) => void }}
 */
export function useMonthFilter(transactions) {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year,  setYear]  = useState(now.getFullYear());

  const prev = () => {
    if (month === 0) { setMonth(11); setYear((y) => y - 1); }
    else { setMonth((m) => m - 1); }
  };

  const next = () => {
    if (month === 11) { setMonth(0); setYear((y) => y + 1); }
    else { setMonth((m) => m + 1); }
  };

  /** Define mês e ano de uma vez — chamado pelo MonthFilter picker ao confirmar. */
  const setFilter = (m, y) => {
    setMonth(m);
    setYear(y);
  };

  const filtered = useMemo(
    () =>
      transactions.filter((t) => {
        const d = new Date(t.date);
        return d.getMonth() === month && d.getFullYear() === year;
      }),
    [transactions, month, year]
  );

  return { month, year, filtered, prev, next, setFilter };
}
