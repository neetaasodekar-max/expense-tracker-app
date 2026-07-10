import React, { useEffect, useState } from "react";
import {
    Alert,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { Colors } from "../../constants/theme";
import { useBanks } from "../../context/banks-context";
import { useColorScheme } from "../../hooks/use-color-scheme";

type AdminView = "welcome" | "balance" | "addBank" | "manageBanks";

export default function AdminScreen() {
  const {
    banks,
    currentBalance,
    addBank,
    updateBank,
    removeBank,
    setCurrentBalance,
  } = useBanks();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];
  const [bankName, setBankName] = useState("");
  const [balanceText, setBalanceText] = useState(String(currentBalance));
  const [menuVisible, setMenuVisible] = useState(false);
  const [activeView, setActiveView] = useState<AdminView>("welcome");
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    setBalanceText(String(currentBalance));
  }, [currentBalance]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const openView = (view: AdminView) => {
    setActiveView(view);
    setMenuVisible(false);
  };

  const handleAddBank = () => {
    const added = addBank(bankName);

    if (added) {
      Alert.alert("Success", "Bank added successfully.");
      setBankName("");
    } else {
      Alert.alert("Info", "Please enter a unique bank name.");
    }
  };

  const handleSaveBalance = () => {
    const parsedBalance = Number(balanceText);

    if (!Number.isNaN(parsedBalance) && parsedBalance >= 0) {
      setCurrentBalance(parsedBalance);
      Alert.alert("Saved", "Current balance updated successfully.");
    } else {
      Alert.alert("Invalid value", "Please enter a valid balance.");
    }
  };

  const formattedDate = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const formattedTime = currentTime.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });

  const styles = StyleSheet.create({
    container: {
      flexGrow: 1,
      padding: 20,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 20,
    },
    menuButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      shadowColor: theme.tint,
      shadowOpacity: 0.1,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
    },
    menuButtonText: {
      fontSize: 22,
      color: theme.text,
      fontWeight: "700",
    },
    title: {
      fontSize: 24,
      fontWeight: "700",
      color: theme.text,
      marginBottom: 4,
    },
    subtitle: {
      fontSize: 14,
      color: theme.mutedText,
      marginBottom: 10,
    },
    welcomeCard: {
      backgroundColor: theme.card,
      borderRadius: 20,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      shadowColor: theme.tint,
      shadowOpacity: 0.14,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      marginBottom: 16,
    },
    welcomeBadge: {
      alignSelf: "flex-start",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: `${theme.tint}14`,
      marginBottom: 12,
    },
    welcomeBadgeText: {
      color: theme.tint,
      fontSize: 12,
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    welcomeDate: {
      fontSize: 13,
      color: theme.mutedText,
      marginTop: 8,
    },
    sectionCard: {
      backgroundColor: theme.card,
      borderColor: theme.cardBorder,
      borderWidth: 1,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      shadowColor: "#000",
      shadowOpacity: 0.04,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 3 },
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: theme.text,
      marginBottom: 8,
    },
    label: {
      fontSize: 14,
      marginBottom: 8,
      fontWeight: "600",
      color: theme.text,
    },
    input: {
      borderWidth: 1,
      borderColor: theme.inputBorder,
      backgroundColor: theme.inputBackground,
      color: theme.text,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 12,
      marginBottom: 12,
    },
    button: {
      backgroundColor: theme.tint,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: "center",
    },
    buttonText: { color: "#fff", fontWeight: "700" },
    secondaryButton: {
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      paddingVertical: 10,
      borderRadius: 10,
      alignItems: "center",
    },
    secondaryButtonText: { color: theme.text, fontWeight: "600" },
    bankItem: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
      gap: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    bankTextInput: {
      flex: 1,
      borderWidth: 1,
      borderColor: theme.inputBorder,
      backgroundColor: theme.inputBackground,
      color: theme.text,
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    drawerBackdrop: {
      flex: 1,
      backgroundColor: theme.overlay,
    },
    drawer: {
      width: "78%",
      height: "100%",
      backgroundColor: theme.card,
      paddingHorizontal: 16,
      paddingTop: 24,
      borderRightWidth: 1,
      borderRightColor: theme.cardBorder,
    },
    drawerTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: theme.text,
      marginBottom: 16,
    },
    drawerItem: {
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    drawerItemText: {
      fontSize: 15,
      color: theme.text,
      fontWeight: "600",
    },
  });

  const renderContent = () => {
    switch (activeView) {
      case "balance":
        return (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Deposit Balance</Text>
            <Text style={styles.label}>Current Balance</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="Enter current balance"
              placeholderTextColor={theme.mutedText}
              value={balanceText}
              onChangeText={setBalanceText}
            />
            <TouchableOpacity style={styles.button} onPress={handleSaveBalance}>
              <Text style={styles.buttonText}>Save Balance</Text>
            </TouchableOpacity>
          </View>
        );
      case "addBank":
        return (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Add Bank</Text>
            <Text style={styles.label}>Bank Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter bank name"
              placeholderTextColor={theme.mutedText}
              value={bankName}
              onChangeText={setBankName}
            />
            <TouchableOpacity style={styles.button} onPress={handleAddBank}>
              <Text style={styles.buttonText}>Add Bank</Text>
            </TouchableOpacity>
          </View>
        );
      case "manageBanks":
        return (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Manage Banks</Text>
            {banks.map((bank, index) => (
              <View key={`${bank}-${index}`} style={styles.bankItem}>
                <TextInput
                  style={styles.bankTextInput}
                  value={bank}
                  onChangeText={(value) => updateBank(index, value)}
                  placeholder="Bank name"
                  placeholderTextColor={theme.mutedText}
                />
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() => removeBank(index)}
                >
                  <Text style={styles.secondaryButtonText}>Remove</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        );
      case "welcome":
      default:
        return (
          <View style={styles.welcomeCard}>
            <View style={styles.welcomeBadge}>
              <Text style={styles.welcomeBadgeText}>Admin panel</Text>
            </View>
            <Text style={styles.title}>Welcome, Pratik Bendale</Text>
            <Text style={styles.subtitle}>
              Manage balances, add banks, and keep your records organized.
            </Text>
            <Text style={styles.welcomeDate}>{formattedDate}</Text>
            <Text style={styles.welcomeDate}>{formattedTime}</Text>
          </View>
        );
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Modal transparent visible={menuVisible} animationType="slide">
        <Pressable
          style={styles.drawerBackdrop}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.drawer}>
            <Text style={styles.drawerTitle}>Admin Menu</Text>
            <TouchableOpacity
              style={styles.drawerItem}
              onPress={() => openView("welcome")}
            >
              <Text style={styles.drawerItemText}>Welcome</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.drawerItem}
              onPress={() => openView("balance")}
            >
              <Text style={styles.drawerItemText}>Deposit Balance</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.drawerItem}
              onPress={() => openView("addBank")}
            >
              <Text style={styles.drawerItemText}>Add Bank Name</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.drawerItem}
              onPress={() => openView("manageBanks")}
            >
              <Text style={styles.drawerItemText}>Edit / Remove Banks</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => setMenuVisible(true)}
          >
            <Text style={styles.menuButtonText}>☰</Text>
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: "flex-end" }}>
            <Text style={styles.subtitle}>{formattedDate}</Text>
            <Text style={styles.subtitle}>{formattedTime}</Text>
          </View>
        </View>

        {renderContent()}
      </ScrollView>
    </View>
  );
}
