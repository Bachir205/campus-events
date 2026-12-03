import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function NotFoundScreen() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Not found" }} />
      <Text style={styles.title}>Page not found</Text>
      <Text style={styles.details}>This link does not lead to any screen of Campus Events.</Text>
      <Link href="/" dismissTo style={styles.link}>
        See all events
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F8FC", padding: 24 },
  title: { fontSize: 28, fontWeight: "900", color: "#172033", marginBottom: 12 },
  details: { fontSize: 17, color: "#475467", marginBottom: 4 },
  link: { fontSize: 17, fontWeight: "800", color: "#5B5FEF", marginTop: 20 },
});
