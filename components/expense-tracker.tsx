import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Colors } from "../constants/theme";
import { useBanks } from "../context/banks-context";
import { useTransactions } from "../context/transactions-context";
import { useColorScheme } from "../hooks/use-color-scheme";

const CATEGORIES = ["Snacks", "Food", "Medical", "Travel", "Other"];
const PAYMENT_MODES = ["Cash", "Credit Card", "Debit Card", "UPI"];

export default function ExpenseTracker() {
  const { banks, currentBalance, setCurrentBalance, resetBalance } = useBanks();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];
  const [selectedCategory, setSelectedCategory] = useState<string>(
    CATEGORIES[0],
  );
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<string>(
    PAYMENT_MODES[0],
  );
  const [selectedBank, setSelectedBank] = useState<string>("");
  const [amountText, setAmountText] = useState<string>("");
  const [remark, setRemark] = useState<string>("");
  const [customCategoryText, setCustomCategoryText] = useState<string>("");

  const categoryRef = useRef<View | null>(null);
  const paymentRef = useRef<View | null>(null);
  const bankRef = useRef<View | null>(null);

  const [menu, setMenu] = useState<{
    visible: boolean;
    type: "categories" | "payment" | "banks" | null;
    x: number;
    y: number;
    width: number;
    height: number;
  }>({ visible: false, type: null, x: 0, y: 0, width: 0, height: 0 });

  const { transactions, addTransaction, clearTransactions } = useTransactions();

  const totalDebited = useMemo(() => {
    return transactions.reduce((sum, tx) => sum + tx.amount, 0);
  }, [transactions]);

  const isCardPaymentMode =
    selectedPaymentMode === "Credit Card" ||
    selectedPaymentMode === "Debit Card" ||
    selectedPaymentMode === "UPI";

  const styles = StyleSheet.create({
    container: {
      padding: 20,
      alignItems: "stretch",
      paddingBottom: 40,
      backgroundColor: theme.background,
    },
    title: {
      fontSize: 24,
      fontWeight: "600",
      marginBottom: 12,
      textAlign: "center",
      color: theme.text,
    },
    label: {
      fontSize: 14,
      marginTop: 12,
      marginBottom: 6,
      fontWeight: "500",
      color: theme.text,
    },
    balance: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.successText,
    },
    dropdownWrapper: {
      position: "relative",
      zIndex: 99999,
    },
    dropdown: {
      padding: 12,
      borderWidth: 1,
      borderColor: theme.inputBorder,
      borderRadius: 6,
      backgroundColor: theme.inputBackground,
    },
    dropdownText: {
      fontSize: 16,
      color: theme.text,
    },
    dropdownList: {
      position: "absolute",
      top: "100%",
      left: 0,
      right: 0,
      marginTop: 4,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 6,
      overflow: "hidden",
      backgroundColor: theme.card,
      zIndex: 20,
      elevation: 4,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: theme.overlay,
    },
    modalList: {
      position: "absolute",
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 6,
      overflow: "hidden",
      backgroundColor: theme.card,
      zIndex: 9999,
      elevation: 8,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.16,
      shadowRadius: 8,
    },
    option: {
      padding: 12,
      backgroundColor: theme.card,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    optionText: {
      fontSize: 16,
      color: theme.text,
    },
    input: {
      borderWidth: 1,
      borderColor: theme.inputBorder,
      backgroundColor: theme.inputBackground,
      color: theme.text,
      padding: 12,
      borderRadius: 6,
    },
    customCategoryInput: {
      marginTop: 8,
    },
    button: {
      marginTop: 12,
      backgroundColor: theme.tint,
      padding: 12,
      borderRadius: 6,
      alignItems: "center",
    },
    resetButton: {
      backgroundColor: theme.icon,
      marginTop: 8,
    },
    buttonText: {
      color: "#fff",
      fontWeight: "600",
    },
    summary: {
      marginTop: 16,
    },
    summaryText: {
      fontSize: 16,
      marginTop: 6,
      color: theme.text,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "600",
      marginTop: 20,
      marginBottom: 10,
      color: theme.text,
    },
    categoryTotalsContainer: {
      backgroundColor: theme.card,
      borderRadius: 8,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    categoryRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    categoryName: {
      fontSize: 14,
      fontWeight: "500",
      color: theme.text,
    },
    categoryAmount: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.dangerText,
    },
    transactionList: {
      backgroundColor: theme.card,
      borderRadius: 8,
      padding: 8,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    transactionItem: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 10,
      paddingHorizontal: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    txLeft: {
      flex: 1,
    },
    txCategory: {
      fontSize: 14,
      fontWeight: "500",
      color: theme.text,
    },
    txTime: {
      fontSize: 12,
      color: theme.mutedText,
      marginTop: 4,
    },
    txAmount: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.dangerText,
    },
    filterContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 16,
    },
    filterButton: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 20,
      backgroundColor: theme.card,
    },
    filterButtonActive: {
      backgroundColor: theme.tint,
      borderColor: theme.tint,
    },
    filterButtonText: {
      fontSize: 12,
      fontWeight: "500",
      color: theme.text,
    },
    filterButtonTextActive: {
      color: "#fff",
    },
    tableContainer: {
      backgroundColor: theme.card,
      borderRadius: 8,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    tableHeader: {
      flexDirection: "row",
      backgroundColor: theme.tint,
      paddingVertical: 12,
      paddingHorizontal: 12,
    },
    tableRow: {
      flexDirection: "row",
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    tableCell: {
      flex: 1,
      fontSize: 14,
      color: theme.text,
    },
    tableCellHeader: {
      fontSize: 14,
      fontWeight: "600",
      color: "#fff",
    },
  });

  useEffect(() => {
    if (isCardPaymentMode && (!selectedBank || !banks.includes(selectedBank))) {
      setSelectedBank(banks[0] ?? "Other");
    }
  }, [banks, isCardPaymentMode, selectedBank]);

  useEffect(() => {
    setCurrentBalance(currentBalance);
  }, [currentBalance, setCurrentBalance]);

  const openMenu = (
    type: "categories" | "payment" | "banks",
    ref: React.RefObject<View | null>,
  ) => {
    const node = ref.current as any;
    if (node && typeof node.measureInWindow === "function") {
      node.measureInWindow(
        (x: number, y: number, width: number, height: number) => {
          setMenu({ visible: true, type, x, y, width, height });
        },
      );
    } else {
      // fallback: just show centered
      setMenu((m) => ({ ...m, visible: true, type }));
    }
  };

  const closeMenu = () => {
    setMenu({ visible: false, type: null, x: 0, y: 0, width: 0, height: 0 });
  };

  const addExpense = () => {
    const amount = parseFloat(amountText);
    if (!amount || amount <= 0) return;

    const finalCategory =
      selectedCategory === "Other"
        ? customCategoryText.trim() || "Other"
        : selectedCategory;

    const newBalance = Math.max(0, currentBalance - amount);
    setCurrentBalance(newBalance);
    addTransaction({
      id: Date.now().toString(),
      category: finalCategory,
      paymentMode: selectedPaymentMode,
      bank: isCardPaymentMode ? selectedBank : null,
      amount,
      remarks: remark.trim() || null,
      timestamp: new Date(),
    });
    setAmountText("");
    setRemark("");
    setCustomCategoryText("");
  };

  const reset = () => {
    resetBalance();
    clearTransactions();
    setAmountText("");
    setRemark("");
    setCustomCategoryText("");
    setSelectedCategory(CATEGORIES[0]);
    setSelectedPaymentMode(PAYMENT_MODES[0]);
    setSelectedBank(banks[0] ?? "Other");
    closeMenu();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Expense Tracker</Text>

      <Text style={styles.label}>Current Balance (INR)</Text>
      <Text style={styles.balance}>₹{currentBalance.toFixed(2)}</Text>

      <Text style={styles.label}>Category</Text>
      <View style={styles.dropdownWrapper}>
        <TouchableOpacity
          ref={categoryRef}
          style={styles.dropdown}
          onPress={() => openMenu("categories", categoryRef)}
        >
          <Text style={styles.dropdownText}>{selectedCategory} ▾</Text>
        </TouchableOpacity>
      </View>

      {selectedCategory === "Other" && (
        <>
          <Text style={styles.label}>Custom Category</Text>
          <TextInput
            style={[styles.input, styles.customCategoryInput]}
            placeholder="Enter category"
            placeholderTextColor={theme.mutedText}
            value={customCategoryText}
            onChangeText={setCustomCategoryText}
          />
        </>
      )}

      <Text style={styles.label}>Payment Mode</Text>
      <View style={styles.dropdownWrapper}>
        <TouchableOpacity
          ref={paymentRef}
          style={styles.dropdown}
          onPress={() => openMenu("payment", paymentRef)}
        >
          <Text style={styles.dropdownText}>{selectedPaymentMode} ▾</Text>
        </TouchableOpacity>
      </View>

      {isCardPaymentMode && (
        <>
          <Text style={styles.label}>Bank</Text>
          <View style={styles.dropdownWrapper}>
            <TouchableOpacity
              ref={bankRef}
              style={styles.dropdown}
              onPress={() => openMenu("banks", bankRef)}
            >
              <Text style={styles.dropdownText}>{selectedBank} ▾</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      <Text style={styles.label}>Amount (INR)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        placeholder="0.00"
        placeholderTextColor={theme.mutedText}
        value={amountText}
        onChangeText={setAmountText}
      />

      <Text style={styles.label}>Remarks</Text>
      <TextInput
        style={[styles.input, styles.customCategoryInput]}
        placeholder="Enter remarks"
        placeholderTextColor={theme.mutedText}
        value={remark}
        onChangeText={setRemark}
      />

      <TouchableOpacity style={styles.button} onPress={addExpense}>
        <Text style={styles.buttonText}>Add Expense</Text>
      </TouchableOpacity>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          Money Debited: ₹{totalDebited.toFixed(2)}
        </Text>
        <Text style={styles.summaryText}>
          Money Saved: ₹{currentBalance.toFixed(2)}
        </Text>
      </View>

      {/* <Text style={styles.sectionTitle}>Per-Category Totals</Text>
      <View style={styles.categoryTotalsContainer}>
        {CATEGORIES.map((cat) => (
          <View key={cat} style={styles.categoryRow}>
            <Text style={styles.categoryName}>{cat}</Text>
            <Text style={styles.categoryAmount}>
              ₹{categoryTotals[cat].toFixed(2)}
            </Text>
          </View>
        ))}
      </View> */}

      {/* <Text style={styles.sectionTitle}>Category Totals by Payment Mode</Text>
      <View style={styles.tableContainer}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableCell, styles.tableCellHeader]}>
            Category
          </Text>
          <Text style={[styles.tableCell, styles.tableCellHeader]}>
            Payment Mode
          </Text>
          <Text style={[styles.tableCell, styles.tableCellHeader]}>Amount</Text>
        </View>
        {categoryPaymentModeData.length > 0 ? (
          categoryPaymentModeData.map((item, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={styles.tableCell}>{item.category}</Text>
              <Text style={styles.tableCell}>{item.paymentMode}</Text>
              <Text style={styles.tableCell}>₹{item.amount.toFixed(2)}</Text>
            </View>
          ))
        ) : (
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>No transactions yet</Text>
          </View>
        )}
      </View> */}

      <TouchableOpacity
        style={[styles.button, styles.resetButton]}
        onPress={reset}
      >
        <Text style={styles.buttonText}>Reset</Text>
      </TouchableOpacity>

      {menu.visible && (
        <Modal
          transparent
          visible={menu.visible}
          animationType="fade"
          onRequestClose={closeMenu}
        >
          <Pressable style={styles.modalBackdrop} onPress={closeMenu}>
            <View
              style={[
                styles.modalList,
                {
                  top: menu.y + menu.height,
                  left: menu.x,
                  width: menu.width,
                },
              ]}
            >
              {menu.type === "categories" &&
                CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={styles.option}
                    onPress={() => {
                      setSelectedCategory(cat);
                      closeMenu();
                    }}
                  >
                    <Text style={styles.optionText}>{cat}</Text>
                  </TouchableOpacity>
                ))}

              {menu.type === "payment" &&
                PAYMENT_MODES.map((mode) => (
                  <TouchableOpacity
                    key={mode}
                    style={styles.option}
                    onPress={() => {
                      setSelectedPaymentMode(mode);
                      closeMenu();
                      if (
                        mode === "Credit Card" ||
                        mode === "Debit Card" ||
                        mode === "UPI"
                      ) {
                        setSelectedBank(banks[0] ?? "Other");
                      }
                    }}
                  >
                    <Text style={styles.optionText}>{mode}</Text>
                  </TouchableOpacity>
                ))}

              {menu.type === "banks" &&
                banks.map((bank) => (
                  <TouchableOpacity
                    key={bank}
                    style={styles.option}
                    onPress={() => {
                      setSelectedBank(bank);
                      closeMenu();
                    }}
                  >
                    <Text style={styles.optionText}>{bank}</Text>
                  </TouchableOpacity>
                ))}
            </View>
          </Pressable>
        </Modal>
      )}
    </ScrollView>
  );
}
