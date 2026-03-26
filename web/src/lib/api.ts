export type EventItem = {
  id: string;
  title: string;
  description: string;
  location: string;
  startsAt: string;
  capacity: number;
  registrationCount: number;
};

export type Attendee = {
  id: string;
  name: string;
  email: string;
  registeredAt: string;
};

function assertServerEnv() {
  const backendUrl = process.env.BACKEND_URL;
  const adminApiKey = process.env.ADMIN_API_KEY;

  if (!backendUrl) {
    throw new Error("Missing BACKEND_URL environment variable.");
  }

  if (!adminApiKey) {
    throw new Error("Missing ADMIN_API_KEY environment variable.");
  }

  return {
    backendUrl,
    adminApiKey,
  };
}

export async function getEvents() {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    return [] as EventItem[];
  }

  const response = await fetch(`${backendUrl}/api/events`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch events.");
  }

  return (await response.json()) as EventItem[];
}

export async function getAttendees(eventId: string) {
  const { backendUrl, adminApiKey } = assertServerEnv();

  const response = await fetch(`${backendUrl}/api/events/${eventId}/attendees`, {
    cache: "no-store",
    headers: {
      "x-admin-key": adminApiKey,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch attendees.");
  }

  const body = (await response.json()) as { attendees: Attendee[] };
  return body.attendees;
}

export async function createEvent(payload: {
  title: string;
  description: string;
  location: string;
  startsAt: string;
  capacity: number;
}) {
  const { backendUrl, adminApiKey } = assertServerEnv();

  const response = await fetch(`${backendUrl}/api/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": adminApiKey,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Failed to create event.");
  }
}

export async function deleteEvent(eventId: string) {
  const { backendUrl, adminApiKey } = assertServerEnv();

  const response = await fetch(`${backendUrl}/api/events/${eventId}`, {
    method: "DELETE",
    headers: {
      "x-admin-key": adminApiKey,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to delete event.");
  }
}
