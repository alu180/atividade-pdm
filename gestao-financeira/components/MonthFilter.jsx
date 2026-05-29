import { useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { MaterialIcons } from "@expo/vector-icons";
import { colors } from "../constants/colors";

const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril",
  "Maio", "Junho", "Julho", "Agosto",
  "Setembro", "Outubro", "Novembro", "Dezembro",
];

// Gera lista de anos: 5 anos atrás até 5 anos à frente do ano atual
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 11 }, (_, i) => THIS_YEAR - 5 + i);

/**
 * Barra de filtro de mês/ano.
 *
 * Exibe "← Maio 2026 →" com:
 *  - setas para navegar mês a mês rapidamente;
 *  - toque no label central abre modal com dois Pickers (mês e ano)
 *    para seleção direta, no estilo nativo Android.
 *
 * @param {{
 *   month:     number,           // 0–11
 *   year:      number,
 *   onPrev:    () => void,
 *   onNext:    () => void,
 *   onConfirm: (month: number, year: number) => void,
 * }} props
 */
export default function MonthFilter({ month, year, onPrev, onNext, onConfirm }) {
  const [pickerVisible, setPickerVisible] = useState(false);

  // Estado temporário dentro do modal — só aplica ao confirmar
  const [tempMonth, setTempMonth] = useState(month);
  const [tempYear,  setTempYear]  = useState(year);

  const openPicker = () => {
    setTempMonth(month);
    setTempYear(year);
    setPickerVisible(true);
  };

  const handleCancel = () => setPickerVisible(false);

  const handleOk = () => {
    setPickerVisible(false);
    onConfirm(tempMonth, tempYear);
  };

  return (
    <>
      {/* ── Barra de navegação ── */}
      <View style={styles.container}>
        <TouchableOpacity onPress={onPrev} hitSlop={12} style={styles.arrow}>
          <MaterialIcons name="chevron-left" size={28} color={colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity onPress={openPicker} style={styles.labelButton}>
          <Text style={styles.label}>{MONTHS[month]} {year}</Text>
          <MaterialIcons name="arrow-drop-down" size={20} color={colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity onPress={onNext} hitSlop={12} style={styles.arrow}>
          <MaterialIcons name="chevron-right" size={28} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* ── Modal com os dois Pickers ── */}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCancel}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={handleCancel}
        >
          {/* Impede que o toque na caixa feche o modal */}
          <TouchableOpacity activeOpacity={1} style={styles.dialog}>
            <Text style={styles.dialogTitle}>Selecionar período</Text>

            <View style={styles.pickersRow}>
              {/* Picker de Mês */}
              <View style={styles.pickerColumn}>
                <Text style={styles.pickerLabel}>Mês</Text>
                <Picker
                  selectedValue={tempMonth}
                  onValueChange={(val) => setTempMonth(val)}
                  style={styles.picker}
                >
                  {MONTHS.map((name, idx) => (
                    <Picker.Item key={idx} label={name} value={idx} />
                  ))}
                </Picker>
              </View>

              {/* Divisor */}
              <View style={styles.divider} />

              {/* Picker de Ano */}
              <View style={styles.pickerColumn}>
                <Text style={styles.pickerLabel}>Ano</Text>
                <Picker
                  selectedValue={tempYear}
                  onValueChange={(val) => setTempYear(val)}
                  style={styles.picker}
                >
                  {YEARS.map((y) => (
                    <Picker.Item key={y} label={String(y)} value={y} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Botões */}
            <View style={styles.buttons}>
              <TouchableOpacity onPress={handleCancel} style={styles.btnCancel}>
                <Text style={styles.btnCancelText}>CANCELAR</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleOk} style={styles.btnOk}>
                <Text style={styles.btnOkText}>OK</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  // ── barra ──
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  arrow: {
    padding: 4,
  },
  labelButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primaryText,
  },

  // ── modal ──
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  dialog: {
    backgroundColor: "#fff",
    borderRadius: 12,
    width: "85%",
    paddingTop: 20,
    paddingBottom: 8,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  dialogTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primaryText,
    textAlign: "center",
    marginBottom: 8,
  },
  pickersRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  pickerColumn: {
    flex: 1,
    alignItems: "center",
  },
  pickerLabel: {
    fontSize: 12,
    color: colors.secondaryText,
    fontWeight: "600",
    marginBottom: 2,
  },
  picker: {
    width: "100%",
  },
  divider: {
    width: 1,
    height: "80%",
    backgroundColor: colors.secondaryText,
    opacity: 0.3,
  },

  // ── botões ──
  buttons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 16,
  },
  btnCancel: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  btnCancelText: {
    color: colors.secondaryText,
    fontWeight: "700",
    fontSize: 14,
  },
  btnOk: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  btnOkText: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: 14,
  },
});
