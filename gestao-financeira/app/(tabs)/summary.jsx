import { useContext, useMemo } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { PieChart } from "react-native-chart-kit";
import { MoneyContext } from "../../contexts/GlobalState";
import SummaryItem from "../../components/SummaryItem";
import MonthFilter from "../../components/MonthFilter";
import { useMonthFilter } from "../../hooks/useMonthFilter";
import { globalStyles } from "../../styles/globalStyles";
import { colors } from "../../constants/colors";

const SCREEN_WIDTH = Dimensions.get("window").width;
const CHART_WIDTH  = SCREEN_WIDTH - 40; // padding horizontal da tela

/**
 * Tela "Resumo".
 *
 * Exibe:
 *  - filtro de mês/ano;
 *  - gráfico de pizza das despesas do período com legenda;
 *  - lista de totais por categoria;
 *  - saldo final do período.
 *
 * @returns {JSX.Element}
 */
export default function Summary() {
  const { transactions, categories, loading } = useContext(MoneyContext);

  // ── Filtro de mês/ano ───────────────────────────────────────────────────────
  const { month, year, filtered, prev, next, setFilter } = useMonthFilter(transactions);

  // ── Totais por categoria e saldo ────────────────────────────────────────────
  const { totalsById, balance } = useMemo(() => {
    const acc = {};
    let saldo = 0;

    for (const c of categories) acc[c.id] = 0;

    for (const t of filtered) {
      const numericValue = Number(t.value);
      if (acc[t.categoryId] !== undefined) {
        acc[t.categoryId] += numericValue;
      }
      const cat = t.category ?? categories.find((c) => c.id === t.categoryId);
      if (cat?.isIncome) {
        saldo += numericValue;
      } else {
        saldo -= numericValue;
      }
    }
    return { totalsById: acc, balance: saldo };
  }, [filtered, categories]);

  // ── Dados para o gráfico de pizza (só despesas com valor > 0) ──────────────
  const { pieData, totalExpenses } = useMemo(() => {
    const data = categories
      .filter((c) => !c.isIncome && (totalsById[c.id] ?? 0) > 0)
      .map((c) => ({
        name:            c.displayName,
        population:      totalsById[c.id],
        color:           c.background,
        legendFontColor: colors.primaryText,
        legendFontSize:  13,
      }));

    const total = data.reduce((sum, d) => sum + d.population, 0);
    return { pieData: data, totalExpenses: total };
  }, [categories, totalsById]);

  if (loading && categories.length === 0) {
    return (
      <View style={[globalStyles.screenContainer, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const balanceStyle =
    balance >= 0 ? globalStyles.positiveText : globalStyles.negativeText;

  return (
    <View style={globalStyles.screenContainer}>
      <ScrollView style={globalStyles.content}>

        {/* ── Filtro ── */}
        <MonthFilter
          month={month}
          year={year}
          onPrev={prev}
          onNext={next}
          onConfirm={setFilter}
        />

        {/* ── Gráfico de pizza ── */}
        {pieData.length > 0 ? (
          <View style={styles.chartSection}>
            <Text style={styles.sectionTitle}>Gastos por categoria</Text>

            <PieChart
              data={pieData}
              width={CHART_WIDTH}
              height={200}
              chartConfig={{
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="16"
              hasLegend={false}   // usamos legenda customizada abaixo
            />

            {/* Legenda customizada */}
            <View style={styles.legend}>
              {pieData.map((item) => {
                const pct = totalExpenses > 0
                  ? ((item.population / totalExpenses) * 100).toFixed(1)
                  : "0.0";
                return (
                  <View key={item.name} style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                    <Text style={styles.legendName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.legendPct}>{pct}%</Text>
                    <Text style={styles.legendValue}>
                      {item.population.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={styles.emptyChart}>
            <Text style={globalStyles.secondaryText}>
              Nenhum gasto registrado neste período.
            </Text>
          </View>
        )}

        <View style={globalStyles.line} />

        {/* ── Totais por categoria ── */}
        <Text style={styles.sectionTitle}>Detalhamento</Text>
        {categories.map((category) => (
          <SummaryItem
            key={category.id}
            category={category}
            value={totalsById[category.id] ?? 0}
          />
        ))}

        <View style={globalStyles.line} />

        {/* ── Saldo ── */}
        <View style={styles.balance}>
          <Text style={styles.balanceText}>Saldo</Text>
          <Text style={balanceStyle}>
            {balance.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </Text>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // ── gráfico ──
  chartSection: {
    alignItems: "center",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.primaryText,
    alignSelf: "flex-start",
    marginBottom: 8,
    marginTop: 4,
  },
  emptyChart: {
    alignItems: "center",
    paddingVertical: 24,
  },

  // ── legenda ──
  legend: {
    width: "100%",
    gap: 8,
    marginTop: 4,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legendDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    flexShrink: 0,
  },
  legendName: {
    flex: 1,
    fontSize: 13,
    color: colors.primaryText,
  },
  legendPct: {
    fontSize: 13,
    color: colors.secondaryText,
    width: 44,
    textAlign: "right",
  },
  legendValue: {
    fontSize: 13,
    color: colors.negativeText,
    fontWeight: "600",
    width: 90,
    textAlign: "right",
  },

  // ── saldo ──
  balance: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  balanceText: {
    fontSize: 18,
    color: colors.primaryText,
    fontWeight: "800",
  },

  // ── loading ──
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
