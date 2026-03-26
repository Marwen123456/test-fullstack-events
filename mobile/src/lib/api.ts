export type EventItem = {
  id: string;
  title: string;
  description: string;
  location: string;
  startsAt: string;
  capacity: number;
  registrationCount: number;
};

export type AuthResponse = {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
};

const apiUrl = process.env.EXPO_PUBLIC_API_URL;

function getApiUrl() {
  if (!apiUrl) {
    throw new Error("EXPO_PUBLIC_API_URL is missing.");
  }

  return apiUrl;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getApiUrl()}${path}`, init);

  if (!response.ok) {
    let message = "Request failed.";

    try {
      const body = (await response.json()) as { message?: string };
      message = body.message ?? message;
    } catch {
      message = response.statusText || message;
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function fetchEvents() {
  return request<EventItem[]>("/api/events");
}

export function fetchEvent(eventId: string) {
  return request<EventItem>(`/api/events/${eventId}`);
}

export function signIn(email: string, password: string) {
  return request<AuthResponse>("/api/auth/signin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

export function signUp(name: string, email: string, password: string) {
  return request<AuthResponse>("/api/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
}

export function registerToEvent(eventId: string, token: string) {
  return request<{ id: string }>(`/api/events/${eventId}/register`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}
