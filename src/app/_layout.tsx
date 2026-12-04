import { Stack } from "expo-router";

// When a link opens the app directly on a screen, the list is placed below it:
// Back then leads to the list instead of leaving the app.
export const unstable_settings = {
  anchor: "index",
};

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Campus Events · Update 1" }} />
      <Stack.Screen name="events/[id]" options={{ title: "Event" }} />
      <Stack.Screen name="about" options={{ title: "About" }} />
    </Stack>
  );
}
