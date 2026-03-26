import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { EventItem } from "@/lib/api";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function EventCard({ event, onPress }: { event: EventItem; onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <LinearGradient colors={["#fff4de", "#f4e9ff"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
        <View style={styles.metaRow}>
          <Text style={styles.date}>{formatDate(event.startsAt)}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {event.registrationCount}/{event.capacity}
            </Text>
          </View>
        </View>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.description} numberOfLines={3}>
          {event.description}
        </Text>
        <Text style={styles.location}>{event.location}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    padding: 20,
    gap: 10,
    shadowColor: "#20180f",
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  date: {
    color: "#7a5a30",
    fontSize: 13,
    fontWeight: "600",
  },
  badge: {
    backgroundColor: "rgba(39, 56, 86, 0.08)",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    color: "#273856",
    fontWeight: "700",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1f2235",
  },
  description: {
    color: "#555a6c",
    lineHeight: 22,
  },
  location: {
    color: "#9c4d27",
    fontWeight: "700",
  },
});
