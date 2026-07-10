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

export default function TransactionHistory() {
  const { transactions } = useTransactions();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  const categoryPaymentModeData = useMemo(() => {
    const data: {
      category: string;
      paymentMode: string;
      amount: number;
    }[] = [];
    const aggregated: Record<string, Record<string, number>> = {};

    transactions.forEach((tx) => {
      if (!aggregated[tx.category]) {
        aggregated[tx.category] = {};
      }
      if (!aggregated[tx.category][tx.paymentMode]) {
        aggregated[tx.category][tx.paymentMode] = 0;
      }
      aggregated[tx.category][tx.paymentMode] += tx.amount;
    });

    const CATEGORIES = ["Snacks", "Food", "Medical", "Travel", "Other"];
    const PAYMENT_MODES = [
      "Cash",
      "Credit Card",
      "Debit Card",
      "Online",
      "UPI",
    ];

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
  }, [transactions]);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const exportToPdf = async () => {
    const rows = transactions.length
      ? transactions
          .map((tx, index) => {
            const time = tx.timestamp.toLocaleString();
            return `
              <tr>
                <td>${index + 1}</td>
                <td>${tx.category}</td>
                <td>${tx.paymentMode}</td>
                <td>${tx.bank ?? "N/A"}</td>
                <td>₹${tx.amount.toFixed(2)}</td>
                <td>${time}</td>
              </tr>`;
          })
          .join("")
      : "<tr><td colspan='6'>No transactions yet</td></tr>";

    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
            h1 { font-size: 20px; margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
            th { background: #5919b3; color: #fff; }
          </style>
        </head>
        <body>
          <h1>Expense Tracker History</h1>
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
    title: {
      fontSize: 22,
      fontWeight: "600",
      marginBottom: 12,
      color: theme.text,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "600",
      marginTop: 20,
      marginBottom: 10,
      color: theme.text,
    },
    tableContainer: {
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 8,
      overflow: "hidden",
    },
    tableHeader: { flexDirection: "row", backgroundColor: theme.tint },
    tableCell: { flex: 1, padding: 12, color: theme.text },
    tableCellHeader: { color: "#fff", fontWeight: "700" },
    tableRow: {
      flexDirection: "row",
      backgroundColor: theme.card,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    transactionList: { marginTop: 20 },
    transactionItem: {
      flexDirection: "row",
      justifyContent: "space-between",
      padding: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
      backgroundColor: theme.card,
      borderRadius: 8,
      marginBottom: 8,
    },
    txLeft: { flex: 1 },
    txCategory: { fontSize: 16, fontWeight: "600", color: theme.text },
    txTime: { marginTop: 4, color: theme.mutedText },
    txAmount: { fontWeight: "700", color: theme.text },
    transactionDetails: {
      backgroundColor: theme.card,
      borderRadius: 8,
      padding: 12,
      marginTop: -6,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    detailText: { fontSize: 13, color: theme.text, marginBottom: 4 },
    exportButton: {
      marginBottom: 12,
      backgroundColor: theme.tint,
      paddingVertical: 10,
      borderRadius: 6,
      alignItems: "center",
    },
    exportButtonText: { color: "#fff", fontWeight: "600" },
  });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Transaction History</Text>
      <TouchableOpacity style={styles.exportButton} onPress={exportToPdf}>
        <Text style={styles.exportButtonText}>Export to PDF</Text>
      </TouchableOpacity>
      <Text style={styles.sectionTitle}>Category Totals by Payment Mode</Text>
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
      </View>
      {transactions.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Transaction History</Text>
          <View style={styles.transactionList}>
            {transactions.map((tx) => {
              const isExpanded = expandedIds.includes(tx.id);
              return (
                <View key={tx.id}>
                  <TouchableOpacity
                    style={styles.transactionItem}
                    onPress={() => toggleExpanded(tx.id)}
                  >
                    <View style={styles.txLeft}>
                      <Text style={styles.txCategory}>{tx.category}</Text>
                      <Text style={styles.txTime}>
                        {tx.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        • {tx.paymentMode}
                      </Text>
                    </View>
                    <Text style={styles.txAmount}>₹{tx.amount.toFixed(2)}</Text>
                  </TouchableOpacity>
                  {isExpanded && (
                    <View style={styles.transactionDetails}>
                      <Text style={styles.detailText}>
                        Payment Mode: {tx.paymentMode}
                      </Text>
                      <Text style={styles.detailText}>
                        Bank: {tx.bank ?? "N/A"}
                      </Text>
                      <Text style={styles.detailText}>
                        Amount: ₹{tx.amount.toFixed(2)}
                      </Text>
                      <Text style={styles.detailText}>
                        Timestamp: {tx.timestamp.toLocaleString()}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </>
      )}
    </ScrollView>
  );
}
