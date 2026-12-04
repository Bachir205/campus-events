import * as Updates from "expo-updates";
import { StyleSheet, Text, View } from "react-native";

// What expo-updates knows about the code that is running: the code embedded in the build,
// or an update downloaded later.
export default function AboutScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Campus Events</Text>

      <Row label="Updates enabled" value={Updates.isEnabled ? "Yes" : "No"} />
      <Row label="Channel" value={Updates.channel || "None"} />
      <Row label="Runtime version" value={Updates.runtimeVersion || "None"} />

      {Updates.isEmbeddedLaunch ? (
        <Text style={styles.running}>Running the code embedded in the build</Text>
      ) : Updates.updateId ? (
        <>
          <Text style={styles.running}>Running a downloaded update</Text>
          <Row label="Update id" value={Updates.updateId} />
          <Row label="Created" value={Updates.createdAt?.toUTCString() ?? "Unknown"} />
        </>
      ) : (
        // A development build: the code is neither embedded nor an update.
        <Text style={styles.running}>Running the code sent by the development server</Text>
      )}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F8FC", padding: 24 },
  title: { fontSize: 28, fontWeight: "900", color: "#172033", marginBottom: 16 },
  row: { backgroundColor: "white", borderRadius: 12, padding: 14, marginBottom: 8 },
  label: { fontSize: 13, fontWeight: "800", color: "#667085" },
  value: { fontSize: 16, color: "#172033", marginTop: 2 },
  running: { fontSize: 16, fontWeight: "800", color: "#16794B", marginTop: 12, marginBottom: 12 },
});
