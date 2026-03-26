export function toUserMessage(error: unknown, fallback: string) {
  if (!(error instanceof Error)) {
    return fallback;
  }

  if (/network|fetch|timed out/i.test(error.message)) {
    return "Probleme reseau. Verifiez votre connexion puis reessayez.";
  }

  return error.message || fallback;
}
