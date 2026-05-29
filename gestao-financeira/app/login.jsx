import { useContext, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { MoneyContext } from "../contexts/GlobalState";
import Button from "../components/Button";
import { globalStyles } from "../styles/globalStyles";
import { colors } from "../constants/colors";

/**
 * Tela de autenticação — alterna entre Login e Cadastro.
 *
 * Após sucesso o GlobalState atualiza `token`, o que dispara o redirect
 * no _layout.jsx para as abas do app.
 *
 * @returns {JSX.Element}
 */
export default function LoginScreen() {
  const { login, register } = useContext(MoneyContext);

  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);

  const isRegister = mode === "register";

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
  };

  const handleSubmit = async () => {
    if (isRegister && name.trim().length < 2) {
      Alert.alert("Informe seu nome (mín. 2 letras).");
      return;
    }
    if (!email.trim()) {
      Alert.alert("Informe o e-mail.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
      // O redirect acontece automaticamente no _layout.jsx ao detectar o token
    } catch (e) {
      const msg = e.message ?? "Tente novamente.";
      Alert.alert(isRegister ? "Erro ao cadastrar" : "Erro ao entrar", msg);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    resetForm();
    setMode((prev) => (prev === "login" ? "register" : "login"));
  };

  return (
    <KeyboardAvoidingView style={styles.screen}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.container}>
          {/* Cabeçalho */}
          <View style={styles.header}>
            <Text style={styles.logo}>💰</Text>
            <Text style={styles.title}>Gestão Financeira</Text>
            <Text style={styles.subtitle}>
              {isRegister ? "Crie sua conta" : "Entre na sua conta"}
            </Text>
          </View>

          {/* Formulário */}
          <View style={styles.form}>
            {isRegister && (
              <View>
                <Text style={globalStyles.inputLabel}>Nome</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Seu nome completo"
                  autoCapitalize="words"
                  style={globalStyles.input}
                  editable={!loading}
                />
              </View>
            )}

            <View>
              <Text style={globalStyles.inputLabel}>E-mail</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="seu@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={globalStyles.input}
                editable={!loading}
              />
            </View>

            <View>
              <Text style={globalStyles.inputLabel}>Senha</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Mínimo 6 caracteres"
                secureTextEntry
                style={globalStyles.input}
                editable={!loading}
              />
            </View>

            <Button onPress={handleSubmit} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={colors.primaryContrast} />
              ) : isRegister ? (
                "Criar conta"
              ) : (
                "Entrar"
              )}
            </Button>
          </View>

          {/* Alternar modo */}
          <View style={styles.switchRow}>
            <Text style={globalStyles.secondaryText}>
              {isRegister ? "Já tem uma conta?" : "Não tem uma conta?"}
            </Text>
            <TouchableOpacity onPress={toggleMode} disabled={loading}>
              <Text style={styles.switchLink}>
                {isRegister ? " Entrar" : " Cadastre-se"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 28,
    paddingVertical: 40,
  },
  header: {
    alignItems: "center",
    marginBottom: 36,
    gap: 6,
  },
  logo: {
    fontSize: 56,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.primaryText,
  },
  subtitle: {
    fontSize: 14,
    color: colors.secondaryText,
  },
  form: {
    gap: 14,
    marginBottom: 24,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  switchLink: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: 14,
  },
});
