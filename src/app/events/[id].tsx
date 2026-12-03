import { useState } from "react";
import * as Linking from "expo-linking";
import { Link, Stack, useLocalSearchParams } from "expo-router";
import { Pressable, Share, StyleSheet, Text, View } from "react-native";
import { findEvent } from "../../events";

export default function EventScreen() {
  const { id, register } = useLocalSearchParams();
  // Hooks come before the "Event not found" return: React calls them in the same order every time.
  const [registered, setRegistered] = useState(false);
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

  // The link only asks. Exactly "1" prepares the registration; any other value, or a repeated
  // key (which arrives as an array), is treated as no request at all. Only the tap registers.
  const registrationRequested = register === "1";

  const share = async () => {
    // createURL adds what depends on where the app runs: campusevents://events/e2 in the
    // development build, exp://<address>:8081/--/events/e2 in Expo Go.
    // The path has no leading slash: with one, the build's link would be campusevents:///events/e2.
    const url = Linking.createURL(`events/${event.id}`);
    try {
      await Share.share({ message: `${event.title}\n${event.date}\n${url}` });
    } catch {
      // The share sheet could not open: nothing was shared, and there is nothing to undo.
    }
  };

  const openInMaps = async () => {
    // An https link leaves the app: Android hands it to the maps application or to the browser.
    const query = encodeURIComponent(`${event.place}, DAUST`);
    try {
      await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
    } catch {
      // No application accepted the link: the user stays on the event.
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: event.title }} />
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.details}>{event.date}</Text>
      <Text style={styles.details}>{event.place}</Text>

      {registered ? (
        <Text style={styles.registered}>You are registered.</Text>
      ) : (
        <>
          {registrationRequested && (
            <Text style={styles.notice}>Confirm your registration with the button below.</Text>
          )}
          <Pressable style={styles.primary} onPress={() => setRegistered(true)}>
            <Text style={styles.primaryText}>Register</Text>
          </Pressable>
        </>
      )}

      <Pressable style={styles.secondary} onPress={share}>
        <Text style={styles.secondaryText}>Share</Text>
      </Pressable>
      <Pressable style={styles.secondary} onPress={openInMaps}>
        <Text style={styles.secondaryText}>Open in Maps</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F8FC", padding: 24 },
  title: { fontSize: 28, fontWeight: "900", color: "#172033", marginBottom: 12 },
  details: { fontSize: 17, color: "#475467", marginBottom: 4 },
  link: { fontSize: 17, fontWeight: "800", color: "#5B5FEF", marginTop: 20 },
  notice: { fontSize: 15, fontWeight: "700", color: "#8A5A00", backgroundColor: "#FFF4D6", borderRadius: 12, padding: 12, marginTop: 20 },
  primary: { height: 50, borderRadius: 14, backgroundColor: "#5B5FEF", alignItems: "center", justifyContent: "center", marginTop: 20 },
  primaryText: { color: "white", fontSize: 16, fontWeight: "800" },
  registered: { fontSize: 17, fontWeight: "800", color: "#16794B", marginTop: 20 },
  secondary: { height: 50, borderRadius: 14, borderWidth: 1.5, borderColor: "#5B5FEF", alignItems: "center", justifyContent: "center", marginTop: 12 },
  secondaryText: { color: "#5B5FEF", fontSize: 16, fontWeight: "800" },
});
