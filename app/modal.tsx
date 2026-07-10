import { Link } from "expo-router";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { Colors } from "../constants/theme";
import { useColorScheme } from "../hooks/use-color-scheme";

export default function ModalScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
      backgroundColor: theme.background,
    },
    title: { fontSize: 20, fontWeight: "600", color: theme.text },
    link: { marginTop: 15, color: theme.tint },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>This is a modal</Text>
      <Link href="/" style={styles.link}>
        Go to home screen
      </Link>
    </View>
  );
}
