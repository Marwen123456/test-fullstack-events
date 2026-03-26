import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { toUserMessage } from "@/lib/error-message";
import { useAuth } from "@/providers/auth-provider";

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function validateForm() {
    if (name.trim().length < 2) {
      return "Veuillez renseigner votre nom complet.";
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return "Veuillez saisir un email valide.";
    }

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || password.length < 8) {
      return "Le mot de passe doit contenir au moins 8 caracteres, une majuscule, une minuscule et un chiffre.";
    }

    return null;
  }

  async function handleSubmit() {
    const formError = validateForm();

    if (formError) {
      setError(formError);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await signUp(name, email, password);
      router.replace("/");
    } catch (nextError) {
      setError(toUserMessage(nextError, "Inscription impossible."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.card}>
        <Text style={styles.title}>Creer un compte</Text>
        <Text style={styles.subtitle}>Utilisez un mot de passe fort avec majuscule, minuscule et chiffre.</Text>

        <TextInput placeholder="Nom complet" style={styles.input} value={name} onChangeText={setName} editable={!loading} />
        <TextInput autoCapitalize="none" keyboardType="email-address" placeholder="Email" style={styles.input} value={email} onChangeText={setEmail} editable={!loading} />
        <TextInput secureTextEntry placeholder="Mot de passe" style={styles.input} value={password} onChangeText={setPassword} editable={!loading} />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={[styles.button, loading ? styles.buttonDisabled : null]} onPress={() => handleSubmit().catch(() => undefined)} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? "Creation..." : "Creer mon compte"}</Text>
        </Pressable>

        <Text style={styles.footer}>
          Deja inscrit ? <Link href="/sign-in" style={styles.link}>Connectez-vous</Link>
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#f6efe2",
  },
  card: {
    backgroundColor: "#fffaf2",
    borderRadius: 28,
    padding: 22,
    gap: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1f2235",
  },
  subtitle: {
    color: "#676d7e",
    lineHeight: 22,
  },
  input: {
    borderWidth: 1,
    borderColor: "rgba(31, 34, 53, 0.12)",
    backgroundColor: "white",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  button: {
    backgroundColor: "#cc6234",
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fffaf4",
    fontWeight: "700",
  },
  error: {
    color: "#9c2e24",
  },
  footer: {
    color: "#676d7e",
    textAlign: "center",
  },
  link: {
    color: "#cc6234",
    fontWeight: "700",
  },
});
