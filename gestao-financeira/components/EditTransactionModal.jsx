import { useContext, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { MoneyContext } from "../contexts/GlobalState";
import Button from "./Button";
import DescriptionInput from "./DescriptionInput";
import CurrencyInput from "./CurrencyInput";
import DatePicker from "./DatePicker";
import CategoryPicker from "./CategoryPicker";
import { globalStyles } from "../styles/globalStyles";
import { colors } from "../constants/colors";

/**
 * Modal de edição de transação.
 *
 * Recebe a transação a ser editada via `transaction` e fecha-se ao
 * chamar `onClose()`. O formulário começa pré-preenchido com os dados
 * atuais da transação.
 *
 * @param {{
 *   visible: boolean,
 *   transaction: object | null,
 *   onClose: () => void,
 * }} props
 * @returns {JSX.Element}
 */
export default function EditTransactionModal({ visible, transaction, onClose }) {
  const { categories, updateTransaction } = useContext(MoneyContext);
  const valueInputRef = useRef();

  // Inicializa o formulário toda vez que `transaction` mudar
  const buildForm = (tx) => ({
    description: tx?.description ?? "",
    value:       Number(tx?.value ?? 0),
    date:        tx?.date ? new Date(tx.date) : new Date(),
    categoryId:  tx?.categoryId ?? "",
  });

  const [form, setForm]           = useState(() => buildForm(transaction));
  const [submitting, setSubmitting] = useState(false);

  // Re-sincroniza o formulário quando a transação muda (outra linha selecionada)
  const prevId = useRef(null);
  if (transaction?.id !== prevId.current) {
    prevId.current = transaction?.id ?? null;
    // Só atualiza se o modal estiver abrindo com uma transação diferente
    if (transaction) setForm(buildForm(transaction));
  }

  const handleSave = async () => {
    if (!form.description.trim()) {
      Alert.alert("Informe a descrição.");
      return;
    }
    if (!form.value || form.value <= 0) {
      Alert.alert("Informe um valor maior que zero.");
      return;
    }
    if (!form.categoryId) {
      Alert.alert("Selecione uma categoria.");
      return;
    }

    setSubmitting(true);
    try {
      await updateTransaction(transaction.id, {
        description: form.description.trim(),
        value:       form.value,
        date:        form.date,
        categoryId:  form.categoryId,
      });
      Alert.alert("Transação atualizada!");
      onClose();
    } catch (e) {
      Alert.alert("Erro ao salvar", e.message ?? "Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.overlay}>
          <KeyboardAvoidingView style={styles.sheet}>
            {/* Cabeçalho */}
            <View style={styles.header}>
              <Text style={styles.title}>Editar transação</Text>
              <TouchableOpacity onPress={onClose} hitSlop={8} disabled={submitting}>
                <MaterialIcons name="close" size={24} color={colors.primaryText} />
              </TouchableOpacity>
            </View>

            <View style={globalStyles.line} />

            {/* Formulário */}
            <ScrollView style={styles.body} keyboardShouldPersistTaps="handled">
              <View style={styles.form}>
                <DescriptionInput
                  form={form}
                  setForm={setForm}
                  valueInputRef={valueInputRef}
                />
                <CurrencyInput
                  form={form}
                  setForm={setForm}
                  valueInputRef={valueInputRef}
                />
                <DatePicker form={form} setForm={setForm} />
                <CategoryPicker
                  form={form}
                  setForm={setForm}
                  categories={categories}
                />
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={onClose}
                  disabled={submitting}
                >
                  <Text style={styles.cancelText}>Cancelar</Text>
                </TouchableOpacity>

                <View style={styles.saveButton}>
                  <Button onPress={handleSave} disabled={submitting}>
                    {submitting ? (
                      <ActivityIndicator color={colors.primaryContrast} />
                    ) : (
                      "Salvar"
                    )}
                  </Button>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
    paddingBottom: 32,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.primaryText,
  },
  body: {
    paddingHorizontal: 20,
  },
  form: {
    gap: 14,
    marginTop: 16,
    marginBottom: 24,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  cancelButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.secondaryText,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    color: colors.primaryText,
    fontSize: 16,
    fontWeight: "600",
  },
  saveButton: {
    flex: 1,
  },
});
