"use server";

import { revalidatePath } from "next/cache";
import { createEvent, deleteEvent } from "@/lib/api";

export type FormActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

export const idleFormState: FormActionState = {
  status: "idle",
  message: "",
};

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createEventAction(_previousState: FormActionState, formData: FormData): Promise<FormActionState> {
  const title = readString(formData, "title");
  const description = readString(formData, "description");
  const location = readString(formData, "location");
  const startsAt = readString(formData, "startsAt");
  const capacity = Number(readString(formData, "capacity"));

  if (!title || !description || !location || !startsAt || Number.isNaN(capacity)) {
    return {
      status: "error",
      message: "Tous les champs obligatoires doivent etre renseignes correctement.",
    };
  }

  try {
    await createEvent({
      title,
      description,
      location,
      startsAt: new Date(startsAt).toISOString(),
      capacity,
    });

    revalidatePath("/");

    return {
      status: "success",
      message: "Evenement cree avec succes.",
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Creation impossible pour le moment.",
    };
  }
}

export async function deleteEventAction(_previousState: FormActionState, formData: FormData): Promise<FormActionState> {
  const eventId = readString(formData, "eventId");

  if (!eventId) {
    return {
      status: "error",
      message: "Identifiant d'evenement manquant.",
    };
  }

  try {
    await deleteEvent(eventId);
    revalidatePath("/");

    return {
      status: "success",
      message: "Evenement supprime.",
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Suppression impossible pour le moment.",
    };
  }
}
