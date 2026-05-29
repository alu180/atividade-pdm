import { useContext, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { MoneyContext } from "../../contexts/GlobalState";
import TransactionItem from "../../components/TransactionItem";
import EditTransactionModal from "../../components/EditTransactionModal";
import MonthFilter from "../../components/MonthFilter";
import { useMonthFilter } from "../../hooks/useMonthFilter";
import { globalStyles } from "../../styles/globalStyles";
import { colors } from "../../constants/colors";

/**
 * Tela "Transações".
 *
 * Lista as transações vindas do servidor, com:
 *  - mensagem de boas-vindas com o nome do usuário logado,
 *  - botão de logout no canto superior direito,
 *  - estado de carregamento inicial,
 *  - mensagem de erro com botão de "Tentar novamente",
 *  - pull-to-refresh,
 *  - long-press para abrir menu de Editar / Excluir.
 *
 * @returns {JSX.Element}
 */
export default function Transactions() {
  const { user, logout, transactions, loading, error, refresh, removeTransaction } =
    useContext(MoneyContext);

  // ── Filtro de mês/ano ───────────────────────────────────────────────────────
  const { month, year, filtered, prev, next, setFilter } = useMonthFilter(transactions);

  // ── Modal de edição ─────────────────────────────────────────────────────────
  const [editingTransaction, setEditingTransaction] = useState(null);

  const openEdit  = (item) => setEditingTransaction(item);
  const closeEdit = ()     => setEditingTransaction(null);

  // ── Long-press: menu Editar / Excluir ───────────────────────────────────────
  const handleLongPress = (item) => {
    Alert.alert(
      item.description,
      "O que deseja fazer?",
      [
        {
          text: "✏️  Editar",
          onPress: () => openEdit(item),
        },
        {
          text: "🗑️  Excluir",
          style: "destructive",
          onPress: () => confirmDelete(item),
        },
        { text: "Cancelar", style: "cancel" },
      ],
      { cancelable: true }
    );
  };

  const confirmDelete = (item) => {
    Alert.alert(
      "Excluir transação",
      `Deseja excluir "${item.description}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await removeTransaction(item.id);
            } catch (e) {
              Alert.alert("Erro ao excluir", e.message ?? "Tente novamente.");
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  // ── Logout ──────────────────────────────────────────────────────────────────
  const handleLogout = () => {
    Alert.alert(
      "Sair",
      "Deseja encerrar a sessão?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Sair", style: "destructive", onPress: logout },
      ],
      { cancelable: true }
    );
  };

  // ── Loading / Error ─────────────────────────────────────────────────────────
  if (loading && transactions.length === 0) {
    return (
      <View style={[globalStyles.screenContainer, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={globalStyles.secondaryText}>Carregando transações...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[globalStyles.screenContainer, styles.center]}>
        <Text style={globalStyles.primaryText}>Não foi possível carregar.</Text>
        <Text style={globalStyles.secondaryText}>{error}</Text>
        <TouchableOpacity onPress={refresh} style={styles.retry}>
          <Text style={styles.retryText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <View style={globalStyles.screenContainer}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onLongPress={() => handleLongPress(item)}
            activeOpacity={0.7}
          >
            <TransactionItem {...item} />
          </TouchableOpacity>
        )}
        ListHeaderComponent={
          <>
            <View style={styles.welcomeRow}>
              <Text style={styles.welcomeText}>
                Olá, {user?.name?.split(" ")[0] ?? "usuário"}! 👋
              </Text>
              <TouchableOpacity onPress={handleLogout} hitSlop={8}>
                <MaterialIcons name="logout" size={22} color={colors.secondaryText} />
              </TouchableOpacity>
            </View>
            <MonthFilter month={month} year={year} onPrev={prev} onNext={next} onConfirm={setFilter} />
          </>
        }
        ListEmptyComponent={
          <Text style={globalStyles.secondaryText}>
            Nenhuma transação em {["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"][month]}.
          </Text>
        }
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} />
        }
        contentContainerStyle={styles.listContent}
      />

      {/* Modal de edição — renderizado fora da FlatList para sobrepor tudo */}
      <EditTransactionModal
        visible={editingTransaction !== null}
        transaction={editingTransaction}
        onClose={closeEdit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    gap: 12,
  },
  welcomeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.primaryText,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 24,
  },
  retry: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  retryText: {
    color: colors.primaryContrast,
    fontWeight: "600",
  },
});
