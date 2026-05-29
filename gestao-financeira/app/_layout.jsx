import { useContext, useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { router, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "../constants/colors";
import GlobalState, { MoneyContext } from "../contexts/GlobalState";

/**
 * Layout interno — lê o contexto e faz o redirect correto.
 * Separado do RootLayout para poder consumir o MoneyContext.
 */
function AuthGate() {
  const { token, authLoading } = useContext(MoneyContext);

  useEffect(() => {
    if (authLoading) return; // ainda restaurando sessão, aguarda

    if (token) {
      // Usuário autenticado → vai para as abas
      router.replace("/(tabs)");
    } else {
      // Sem token → vai para login
      router.replace("/login");
    }
  }, [token, authLoading]);

  // Mostra spinner enquanto verifica a sessão salva
  if (authLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return null;
}

export default function RootLayout() {
  return (
    <GlobalState>
      <StatusBar backgroundColor={colors.primary} style="light" />
      <Stack>
        <Stack.Screen name="login"  options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <AuthGate />
    </GlobalState>
  );
}
