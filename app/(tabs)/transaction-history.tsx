import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import React, { useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Colors } from "../../constants/theme";
import { useTransactions } from "../../context/transactions-context";
import { useColorScheme } from "../../hooks/use-color-scheme";
// ... keep imports the same ...

// 1. Move static configurations OUTSIDE the component so they don't break hooks
const PAYMENT_MODES = ["All", "Cash", "Credit Card", "Debit Card", "Online", "UPI"];
const CATEGORIES = ["Snacks", "Food", "Medical", "Travel", "Other"];

export default function TransactionHistory() {
  const { transactions } = useTransactions();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];
  
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<string>("All");
  const [selectedBankFilter, setSelectedBankFilter] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  // 2. Updated useMemo dependency arrays with variables defined outside
  const categoryPaymentModeData = useMemo(() => {
    const data: { category: string; paymentMode: string; amount: number }[] = [];
    const aggregated: Record<string, Record<string, number>> = {};

    transactions.forEach((tx) => {
      if (selectedPaymentMode !== "All" && tx.paymentMode !== selectedPaymentMode) return;
      
      if (!aggregated[tx.category]) aggregated[tx.category] = {};
      if (!aggregated[tx.category][tx.paymentMode]) aggregated[tx.category][tx.paymentMode] = 0;
      
      aggregated[tx.category][tx.paymentMode] += tx.amount;
    });

    CATEGORIES.forEach((cat) => {
      PAYMENT_MODES.forEach((mode) => {
        if (aggregated[cat]?.[mode]) {
          data.push({
            category: cat,
            paymentMode: mode,
            amount: aggregated[cat][mode],
          });
        }
      });
    });

    return data;
  }, [transactions, selectedPaymentMode]); // Clean array — no static config variables needed!

  // ... keep the rest of the component exactly the same ...

  // 2. Calculate bank-specific spends for Card/UPI options
  const bankSummaryData = useMemo(() => {
    const bankMap: Record<string, number> = {};
    
    transactions.forEach((tx) => {
      // Only aggregate if it's Debit Card, Credit Card, or UPI
      const matchesMode = ["Debit Card", "Credit Card", "UPI"].includes(tx.paymentMode);
      if (!matchesMode) return;

      // Filter by top-level payment mode selection if one is active
      if (selectedPaymentMode !== "All" && tx.paymentMode !== selectedPaymentMode) return;

      const bankName = tx.bank || "Unknown Bank";
      bankMap[bankName] = (bankMap[bankName] || 0) + tx.amount;
    });

    return Object.entries(bankMap).map(([bankName, totalAmount]) => ({
      bankName,
      totalAmount,
    }));
  }, [transactions, selectedPaymentMode]);

  // 3. Filter final transaction list down by both dropdown and bank selection links
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (selectedPaymentMode !== "All" && tx.paymentMode !== selectedPaymentMode) return false;
      if (selectedBankFilter && (tx.bank || "Unknown Bank") !== selectedBankFilter) return false;
      return true;
    });
  }, [transactions, selectedPaymentMode, selectedBankFilter]);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const exportToPdf = async () => {
    const rows = filteredTransactions.length
      ? filteredTransactions
          .map((tx, index) => {
            const time = tx.timestamp.toLocaleString();
            return `
              <tr>
                <td>${index + 1}</td>
                <td>${tx.category}</td>
                <td>${tx.paymentMode}</td>
                <td>${tx.bank ?? "N/A"}</td>
                <td>${tx.remarks ?? "N/A"}</td>
                <td>₹${tx.amount.toFixed(2)}</td>
                <td>${time}</td>
              </tr>`;
          })
          .join("")
      : "<tr><td colspan='6'>No transactions found matching filters</td></tr>";

    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
            h1 { font-size: 20px; margin-bottom: 4px; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
            th { background: #5919b3; color: #fff; }
          </style>
        </head>
        <body>
          <h1>Expense Tracker History</h1>
          <p style="margin: 0; font-size: 14px; color: #555;">User: <strong>Pratik Bendale</strong></p>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Category</th>
                <th>Payment Mode</th>
                <th>Bank</th>
                <th>Amount</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>`;

    try {
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Export transaction history",
      });
    } catch {
      Alert.alert("Export failed", "Unable to export the transaction history.");
    }
  };

  const styles = StyleSheet.create({
    container: { padding: 16, backgroundColor: theme.background },
    title: { fontSize: 22, fontWeight: "600", marginBottom: 12, color: theme.text },
    sectionTitle: { fontSize: 16, fontWeight: "600", marginTop: 20, marginBottom: 10, color: theme.text },
    
    // Filter chips styles
    filterContainer: { marginBottom: 16 },
    filterLabel: { fontSize: 14, fontWeight: "500", color: theme.text, marginBottom: 8 },
    chipsScroll: { flexDirection: "row", marginBottom: 8 },
    chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: theme.cardBorder, marginRight: 8 },
    activeChip: { backgroundColor: theme.tint },
    chipText: { color: theme.text, fontSize: 13 },
    activeChipText: { color: "#fff", fontWeight: "600" },
    
    // Active bank link filter visual status indicator
    clearBankFilterBtn: { marginTop: 4, padding: 6, backgroundColor: '#fbe9e7', borderRadius: 4, alignSelf: 'flex-start' },
    clearBankFilterText: { color: '#c62828', fontSize: 12, fontWeight: '600' },

    tableContainer: { borderWidth: 1, borderColor: theme.cardBorder, borderRadius: 8, overflow: "hidden" },
    tableHeader: { flexDirection: "row", backgroundColor: theme.tint },
    tableCell: { flex: 1, padding: 12, color: theme.text, fontSize: 13 },
    tableCellHeader: { color: "#fff", fontWeight: "700" },
    tableRow: { flexDirection: "row", backgroundColor: theme.card, borderBottomWidth: 1, borderBottomColor: theme.cardBorder },
    linkCell: { color: theme.tint, fontWeight: "600", textDecorationLine: "underline" },

    transactionList: { marginTop: 12 },
    transactionItem: { flexDirection: "row", justifyContent: "space-between", padding: 12, borderBottomWidth: 1, borderBottomColor: theme.cardBorder, backgroundColor: theme.card, borderRadius: 8, marginBottom: 8 },
    txLeft: { flex: 1 },
    txCategory: { fontSize: 16, fontWeight: "600", color: theme.text },
    txTime: { marginTop: 4, color: theme.mutedText },
    txAmount: { fontWeight: "700", color: theme.text },
    transactionDetails: { backgroundColor: theme.card, borderRadius: 8, padding: 12, marginTop: -6, marginBottom: 8, borderWidth: 1, borderColor: theme.cardBorder },
    detailText: { fontSize: 13, color: theme.text, marginBottom: 4 },
    exportButton: { marginBottom: 12, backgroundColor: theme.tint, paddingVertical: 10, borderRadius: 6, alignItems: "center" },
    exportButtonText: { color: "#fff", fontWeight: "600" },
  });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Transaction History</Text>
      
      <TouchableOpacity style={styles.exportButton} onPress={exportToPdf}>
        <Text style={styles.exportButtonText}>Export to PDF</Text>
      </TouchableOpacity>

      {/* Filter Selector UI (Horizontal Chips Layout for seamless mobile navigation) */}
      <View style={styles.filterContainer}>
        <Text style={styles.filterLabel}>Filter by Payment Mode:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
          {PAYMENT_MODES.map((mode) => {
            const isActive = selectedPaymentMode === mode;
            return (
              <TouchableOpacity
                key={mode}
                style={[styles.chip, isActive && styles.activeChip]}
                onPress={() => {
                  setSelectedPaymentMode(mode);
                  setSelectedBankFilter(null); // Clear bank depth filter on general change
                }}
              >
                <Text style={[styles.chipText, isActive && styles.activeChipText]}>{mode}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {selectedBankFilter && (
          <TouchableOpacity style={styles.clearBankFilterBtn} onPress={() => setSelectedBankFilter(null)}>
            <Text style={styles.clearBankFilterText}>✕ Clear Bank Filter: {selectedBankFilter}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Bank Spends Breakdown (Active for Debit, Credit, UPI selections) */}
      {bankSummaryData.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Total Spends by Bank (Card / UPI)</Text>
          <View style={styles.tableContainer}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCell, styles.tableCellHeader]}>Bank Name</Text>
              <Text style={[styles.tableCell, styles.tableCellHeader]}>Total Amount</Text>
              <Text style={[styles.tableCell, styles.tableCellHeader]}>Action</Text>
            </View>
            {bankSummaryData.map((item, index) => (
              <View key={index} style={styles.tableRow}>
                <Text style={styles.tableCell}>{item.bankName}</Text>
                <Text style={styles.tableCell}>₹{item.totalAmount.toFixed(2)}</Text>
                <TouchableOpacity style={styles.tableCell} onPress={() => setSelectedBankFilter(item.bankName)}>
                  <Text style={styles.linkCell}>View Spends</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </>
      )}

      <Text style={styles.sectionTitle}>Category Totals</Text>
      <View style={styles.tableContainer}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableCell, styles.tableCellHeader]}>Category</Text>
          <Text style={[styles.tableCell, styles.tableCellHeader]}>Payment Mode</Text>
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
            <Text style={styles.tableCell}>No data found for this selection</Text>
          </View>
        )}
      </View>

      {/* Filtered Transaction List Feed */}
      <Text style={styles.sectionTitle}>
        Transactions {selectedBankFilter ? `(${selectedBankFilter})` : ""}
      </Text>
      <View style={styles.transactionList}>
        {filteredTransactions.length > 0 ? (
          filteredTransactions.map((tx) => {
            const isExpanded = expandedIds.includes(tx.id);
            return (
              <View key={tx.id}>
                <TouchableOpacity style={styles.transactionItem} onPress={() => toggleExpanded(tx.id)}>
                  <View style={styles.txLeft}>
                    <Text style={styles.txCategory}>{tx.category}</Text>
                    <Text style={styles.txTime}>
                      {tx.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} • {tx.paymentMode}
                    </Text>
                  </View>
                  <Text style={styles.txAmount}>₹{tx.amount.toFixed(2)}</Text>
                </TouchableOpacity>
                
                {isExpanded && (
                  <View style={styles.transactionDetails}>
                    <Text style={styles.detailText}>Payment Mode: {tx.paymentMode}</Text>
                    <Text style={styles.detailText}>Bank: {tx.bank ?? "N/A"}</Text>
                    <Text style={styles.detailText}>Amount: ₹{tx.amount.toFixed(2)}</Text>
                    <Text style={styles.detailText}>Remark: {tx.remarks ?? "N/A"}</Text>
                    <Text style={styles.detailText}>Timestamp: {tx.timestamp.toLocaleString()}</Text>
                  </View>
                )}
              </View>
            );
          })
        ) : (
          <Text style={{ color: theme.mutedText, textAlign: 'center', marginTop: 12 }}>
            No individual transactions match your active filters.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}