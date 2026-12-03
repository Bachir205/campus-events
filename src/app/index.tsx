import { Link } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text } from "react-native";
import { EVENTS } from "../events";

export default function EventList() {
  return (
    <FlatList
      data={EVENTS}
      keyExtractor={(item) => item.id}
      style={styles.list}
      contentContainerStyle={styles.content}
      renderItem={({ item }) => (
        <Link href={{ pathname: "/events/[id]", params: { id: item.id } }} asChild>
          <Pressable style={styles.row}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.details}>
              {item.date} · {item.place}
            </Text>
          </Pressable>
        </Link>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: "#F7F8FC" },
  content: { padding: 16, gap: 12 },
  row: { backgroundColor: "white", borderRadius: 14, padding: 16 },
  title: { fontSize: 18, fontWeight: "800", color: "#172033" },
  details: { fontSize: 14, color: "#667085", marginTop: 4 },
});
