import { StyleSheet, Text, View } from "react-native";

import { Colors } from "../../constants/theme";
import { useColorScheme } from "../../hooks/use-color-scheme";

export const unstable_settings = {
  hidden: true,
};

export default function TabTwoScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];

  const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: theme.background },
    title: {
      fontSize: 22,
      fontWeight: "600",
      marginBottom: 8,
      color: theme.text,
    },
    lead: { fontSize: 16, color: theme.mutedText },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Explore Tab</Text>
      <Text style={styles.lead}>
        This app includes example code to help you get started.
      </Text>
    </View>
  );
}
