import { Link } from "expo-router";
import * as Updates from "expo-updates";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { EVENTS } from "../events";

export default function EventList() {
  // True once a newer update has been downloaded and is waiting for the next start.
  const { isUpdatePending } = Updates.useUpdates();

  return (
    <FlatList
      data={EVENTS}
      keyExtractor={(item) => item.id}
      style={styles.list}
      contentContainerStyle={styles.content}
      ListHeaderComponent={isUpdatePending ? <NewVersionBanner /> : undefined}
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
      ListFooterComponent={
        <Link href="/about" style={styles.about}>
          About this app
        </Link>
      }
    />
  );
}

// Without this, a downloaded update only starts the next time the app is opened.
function NewVersionBanner() {
  const restart = async () => {
    try {
      await Updates.reloadAsync();
    } catch {
      // The app could not restart now: the update will start the next time the app is opened.
    }
  };

  return (
    <View style={styles.banner}>
      <Text style={styles.bannerText}>A new version is available</Text>
      <Pressable style={styles.restart} onPress={restart}>
        <Text style={styles.restartText}>Restart</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: "#F7F8FC" },
  content: { padding: 16, gap: 12 },
  row: { backgroundColor: "white", borderRadius: 14, padding: 16 },
  title: { fontSize: 18, fontWeight: "800", color: "#172033" },
  details: { fontSize: 14, color: "#667085", marginTop: 4 },
  about: { fontSize: 15, fontWeight: "800", color: "#5B5FEF", textAlign: "center", paddingVertical: 12 },
  banner: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#E8F1FF", borderRadius: 14, padding: 14 },
  bannerText: { flex: 1, fontSize: 15, fontWeight: "800", color: "#172033" },
  restart: { backgroundColor: "#5B5FEF", borderRadius: 10, paddingHorizontal: 16, paddingVertical: 9 },
  restartText: { color: "white", fontSize: 15, fontWeight: "800" },
});
