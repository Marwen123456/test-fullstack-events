import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchEvent, registerToEvent, type EventItem } from "@/lib/api";
import { toUserMessage } from "@/lib/error-message";
import { useAuth } from "@/providers/auth-provider";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { token, user } = useAuth();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  async function loadEvent() {
    if (!id) {
      return;
    }

    try {
      const response = await fetchEvent(id);
      setEvent(response);
      setError(null);
    } catch (nextError) {
      setError(toUserMessage(nextError, "Impossible de charger l'evenement."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!id) {
      return;
    }

    loadEvent().catch(() => undefined);
  }, [id]);

  async function handleRegister() {
    if (!id || !token) {
      router.push("/sign-in");
      return;
    }

    try {
      setRegistering(true);
      setError(null);
      setSuccess(null);
      await registerToEvent(id, token);
      const refreshedEvent = await fetchEvent(id);
      setEvent(refreshedEvent);
      setSuccess("Votre inscription est confirmee.");
    } catch (nextError) {
      setError(toUserMessage(nextError, "Inscription impossible."));
    } finally {
      setRegistering(false);
    }
  }

  const isEventFull = !!event && event.registrationCount >= event.capacity;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        {loading ? <Text style={styles.helper}>Chargement...</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {!loading && error ? (
          <Pressable style={styles.retryButton} onPress={() => {
            setLoading(true);
            loadEvent().catch(() => undefined);
          }}>
            <Text style={styles.retryButtonText}>Recharger</Text>
          </Pressable>
        ) : null}

        {event ? (
          <View style={styles.card}>
            <Text style={styles.title}>{event.title}</Text>
            <Text style={styles.date}>{formatDate(event.startsAt)}</Text>
            <Text style={styles.location}>{event.location}</Text>
            <Text style={styles.description}>{event.description}</Text>

            <View style={styles.infoRow}>
              <View style={styles.infoPill}>
                <Text style={styles.infoLabel}>Places prises</Text>
                <Text style={styles.infoValue}>{event.registrationCount}</Text>
              </View>
              <View style={styles.infoPill}>
                <Text style={styles.infoLabel}>Capacite</Text>
                <Text style={styles.infoValue}>{event.capacity}</Text>
              </View>
            </View>

            <Text style={styles.helper}>{user ? `Inscription avec ${user.email}` : "Connectez-vous pour vous inscrire a cet evenement."}</Text>
            {isEventFull ? <Text style={styles.error}>Les inscriptions sont fermees pour cet evenement.</Text> : null}
            {success ? <Text style={styles.success}>{success}</Text> : null}

            <Pressable
              style={[styles.button, registering || isEventFull ? styles.buttonDisabled : null]}
              onPress={() => handleRegister().catch(() => undefined)}
              disabled={registering || isEventFull}
            >
              <Text style={styles.buttonText}>
                {registering ? "Inscription..." : isEventFull ? "Complet" : user ? "S'inscrire a l'evenement" : "Se connecter pour s'inscrire"}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f6efe2",
  },
  content: {
    padding: 20,
    gap: 16,
  },
  card: {
    backgroundColor: "#fffaf2",
    borderRadius: 30,
    padding: 22,
    gap: 14,
  },
  title: {
    fontSize: 32,
    lineHeight: 36,
    fontWeight: "800",
    color: "#1f2235",
  },
  date: {
    color: "#9c4d27",
    fontWeight: "700",
  },
  location: {
    color: "#273856",
    fontWeight: "700",
  },
  description: {
    color: "#555a6c",
    lineHeight: 24,
    fontSize: 15,
  },
  infoRow: {
    flexDirection: "row",
    gap: 12,
  },
  infoPill: {
    flex: 1,
    backgroundColor: "#f3ecde",
    borderRadius: 20,
    padding: 14,
    gap: 6,
  },
  infoLabel: {
    color: "#6b645c",
  },
  infoValue: {
    color: "#1f2235",
    fontSize: 24,
    fontWeight: "800",
  },
  helper: {
    color: "#6d675d",
  },
  error: {
    color: "#9c2e24",
    backgroundColor: "rgba(156, 46, 36, 0.1)",
    padding: 14,
    borderRadius: 18,
  },
  success: {
    color: "#21563a",
    backgroundColor: "rgba(33, 86, 58, 0.12)",
    padding: 14,
    borderRadius: 18,
  },
  button: {
    backgroundColor: "#cc6234",
    borderRadius: 999,
    alignItems: "center",
    paddingVertical: 14,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fffaf4",
    fontWeight: "700",
  },
  retryButton: {
    alignSelf: "flex-start",
    backgroundColor: "#f4ebd8",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  retryButtonText: {
    color: "#1f2235",
    fontWeight: "700",
  },
});