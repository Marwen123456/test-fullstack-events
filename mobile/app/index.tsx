import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EventCard } from "@/components/event-card";
import { toUserMessage } from "@/lib/error-message";
import { fetchEvents, type EventItem } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";

export default function HomeScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function loadEvents() {
    try {
      setError(null);
      const response = await fetchEvents();
      setEvents(response);
    } catch (nextError) {
      setError(toUserMessage(nextError, "Impossible de charger les evenements."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadEvents().catch(() => undefined);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {
          setRefreshing(true);
          loadEvents().catch(() => undefined);
        }} />}
      >
        <View style={styles.headerCard}>
          <Text style={styles.eyebrow}>Application mobile</Text>
          <Text style={styles.title}>Explorez, connectez-vous et rejoignez un evenement.</Text>
          <Text style={styles.subtitle}>
            {user ? `Connecte en tant que ${user.name}` : "Connectez-vous pour reserver votre place depuis l'application."}
          </Text>

          <View style={styles.actionsRow}>
            {user ? (
              <Pressable style={[styles.actionButton, styles.secondaryButton]} onPress={() => signOut().catch(() => undefined)}>
                <Text style={styles.secondaryButtonText}>Se deconnecter</Text>
              </Pressable>
            ) : (
              <>
                <Pressable style={styles.actionButton} onPress={() => router.push("/sign-in") }>
                  <Text style={styles.actionButtonText}>Se connecter</Text>
                </Pressable>
                <Pressable style={[styles.actionButton, styles.secondaryButton]} onPress={() => router.push("/sign-up") }>
                  <Text style={styles.secondaryButtonText}>Creer un compte</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {error ? (
          <Pressable style={styles.retryButton} onPress={() => loadEvents().catch(() => undefined)}>
            <Text style={styles.retryButtonText}>Reessayer</Text>
          </Pressable>
        ) : null}
        {loading ? <Text style={styles.helper}>Chargement des evenements...</Text> : null}

        <View style={styles.list}>
          {events.map((event) => (
            <EventCard key={event.id} event={event} onPress={() => router.push(`/events/${event.id}`)} />
          ))}
        </View>

        {!loading && events.length === 0 ? <Text style={styles.helper}>Aucun evenement disponible.</Text> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f6efe2",
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 18,
  },
  headerCard: {
    backgroundColor: "#1f2235",
    borderRadius: 30,
    padding: 22,
    gap: 12,
  },
  eyebrow: {
    color: "#f5b56f",
    textTransform: "uppercase",
    letterSpacing: 2,
    fontWeight: "700",
    fontSize: 12,
  },
  title: {
    color: "#fff9f1",
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "800",
  },
  subtitle: {
    color: "#c9cfde",
    fontSize: 15,
    lineHeight: 22,
  },
  actionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    backgroundColor: "#cc6234",
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  actionButtonText: {
    color: "#fffaf4",
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: "#f4ebd8",
  },
  secondaryButtonText: {
    color: "#1f2235",
    fontWeight: "700",
  },
  list: {
    gap: 16,
  },
  helper: {
    color: "#6d675d",
    textAlign: "center",
  },
  error: {
    color: "#9c2e24",
    backgroundColor: "rgba(156, 46, 36, 0.1)",
    padding: 14,
    borderRadius: 18,
  },
  retryButton: {
    alignSelf: "center",
    backgroundColor: "#f4ebd8",
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  retryButtonText: {
    color: "#1f2235",
    fontWeight: "700",
  },
});
