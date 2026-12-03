import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Campus Events" }} />
      <Stack.Screen name="events/[id]" options={{ title: "Event" }} />
    </Stack>
  );
}
