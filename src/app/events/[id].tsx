import { Link, Stack, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { findEvent } from "../../events";

export default function EventScreen() {
  const { id } = useLocalSearchParams();
  const event = findEvent(id);

  if (!event) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: "Not found" }} />
        <Text style={styles.title}>Event not found</Text>
        <Text style={styles.details}>
          This event does not exist or is no longer available.
        </Text>
        <Link href="/" dismissTo style={styles.link}>
          See all events
        </Link>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: event.title }} />
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.details}>{event.date}</Text>
      <Text style={styles.details}>{event.place}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F8FC", padding: 24 },
  title: { fontSize: 28, fontWeight: "900", color: "#172033", marginBottom: 12 },
  details: { fontSize: 17, color: "#475467", marginBottom: 4 },
  link: { fontSize: 17, fontWeight: "800", color: "#5B5FEF", marginTop: 20 },
});
