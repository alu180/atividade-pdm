import { createContext, useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api, setAuthToken } from "../services/api";

export const MoneyContext = createContext();

const TOKEN_KEY = "@gestao_financeira:token";
const USER_KEY  = "@gestao_financeira:user";

/**
 * Provider global do app.
 *
 * Centraliza:
 *  - autenticação (login, logout, registro, persistência via AsyncStorage);
 *  - hidratação inicial das categorias e transações a partir da API REST;
 *  - estado de carregamento e erro de rede;
 *  - ações para criar/excluir transações e categorias mantendo o estado em sync.
 *
 * @param {{ children: React.ReactNode }} props
 * @returns {JSX.Element}
 */
export default function GlobalState({ children }) {
  // ── Auth ──────────────────────────────────────────────────────────────────
  const [user, setUser]               = useState(null);  // { id, name, email }
  const [token, setToken]             = useState(null);
  const [authLoading, setAuthLoading] = useState(true);  // aguarda restaurar sessão

  // ── Dados ─────────────────────────────────────────────────────────────────
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  // ── Restaurar sessão salva ─────────────────────────────────────────────────
  useEffect(() => {
    async function restoreSession() {
      try {
        const [savedToken, savedUser] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(USER_KEY),
        ]);
        if (savedToken && savedUser) {
          setAuthToken(savedToken);
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
        }
      } catch (e) {
        console.warn("Erro ao restaurar sessão:", e);
      } finally {
        setAuthLoading(false);
      }
    }
    restoreSession();
  }, []);

  // ── Login ──────────────────────────────────────────────────────────────────
  /**
   * Autentica o usuário, persiste o token e atualiza o contexto.
   *
   * @param {string} email
   * @param {string} password
   * @returns {Promise<void>}
   */
  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password });
    // data = { token, user: { id, name, email } }
    setAuthToken(data.token);
    setToken(data.token);
    setUser(data.user);
    await Promise.all([
      AsyncStorage.setItem(TOKEN_KEY, data.token),
      AsyncStorage.setItem(USER_KEY, JSON.stringify(data.user)),
    ]);
  }, []);

  // ── Register ───────────────────────────────────────────────────────────────
  /**
   * Cadastra um novo usuário e faz login automático em seguida.
   *
   * @param {string} name
   * @param {string} email
   * @param {string} password
   * @returns {Promise<void>}
   */
  const register = useCallback(async (name, email, password) => {
    await api.register({ name, email, password });
    await login(email, password);
  }, [login]);

  // ── Logout ─────────────────────────────────────────────────────────────────
  /**
   * Limpa a sessão local e reseta o estado do app.
   *
   * @returns {Promise<void>}
   */
  const logout = useCallback(async () => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    setTransactions([]);
    setCategories([]);
    await Promise.all([
      AsyncStorage.removeItem(TOKEN_KEY),
      AsyncStorage.removeItem(USER_KEY),
    ]);
  }, []);

  // ── Dados: refresh ─────────────────────────────────────────────────────────
  /**
   * Recarrega categorias e transações do servidor em paralelo.
   *
   * @returns {Promise<void>}
   */
  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, txs] = await Promise.all([
        api.listCategories(),
        api.listTransactions(),
      ]);
      setCategories(cats);
      setTransactions(txs);
    } catch (e) {
      setError(e.message ?? "Falha ao carregar dados do servidor");
    } finally {
      setLoading(false);
    }
  }, []);

  // Carrega dados assim que o token estiver disponível
  useEffect(() => {
    if (token) refresh();
  }, [token, refresh]);

  // ── Transações ─────────────────────────────────────────────────────────────
  /**
   * Cria uma nova transação no servidor e adiciona-a ao estado local.
   *
   * @param {{description: string, value: number, date: Date|string, categoryId: string}} data
   * @returns {Promise<object>} Transação criada (já com a categoria expandida).
   */
  const addTransaction = useCallback(async (data) => {
    const created = await api.createTransaction(data);
    setTransactions((prev) => [created, ...prev]);
    return created;
  }, []);

  /**
   * Edita uma transação no servidor e atualiza-a no estado local.
   *
   * @param {string} id
   * @param {{description?: string, value?: number, date?: Date|string, categoryId?: string}} data
   * @returns {Promise<object>} Transação atualizada (com a categoria expandida).
   */
  const updateTransaction = useCallback(async (id, data) => {
    const updated = await api.updateTransaction(id, data);
    setTransactions((prev) => prev.map((t) => (t.id === id ? updated : t)));
    return updated;
  }, []);

  /**
   * Exclui uma transação no servidor e remove-a do estado local.
   *
   * @param {string} id
   * @returns {Promise<void>}
   */
  const removeTransaction = useCallback(async (id) => {
    await api.deleteTransaction(id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── Categorias ─────────────────────────────────────────────────────────────
  /**
   * Cria uma nova categoria no servidor e adiciona-a ao estado local.
   *
   * @param {{name: string, displayName: string, icon: string, background: string, isIncome?: boolean}} data
   * @returns {Promise<object>} Categoria criada.
   */
  const addCategory = useCallback(async (data) => {
    const created = await api.createCategory(data);
    setCategories((prev) =>
      [...prev, created].sort((a, b) => a.displayName.localeCompare(b.displayName))
    );
    return created;
  }, []);

  /**
   * Exclui uma categoria no servidor e remove-a do estado local.
   * Categorias padrão (`isDefault`) são bloqueadas pelo back-end.
   *
   * @param {string} id
   * @returns {Promise<void>}
   */
  const removeCategory = useCallback(async (id) => {
    await api.deleteCategory(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return (
    <MoneyContext.Provider
      value={{
        // Auth
        user,
        token,
        authLoading,
        login,
        register,
        logout,
        // Dados
        transactions,
        categories,
        loading,
        error,
        refresh,
        addTransaction,
        updateTransaction,
        removeTransaction,
        addCategory,
        removeCategory,
      }}
    >
      {children}
    </MoneyContext.Provider>
  );
}
