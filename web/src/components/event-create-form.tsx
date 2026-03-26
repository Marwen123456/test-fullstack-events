"use client";

import { useActionState } from "react";
import { createEventAction, idleFormState } from "@/app/actions";
import { ActionSubmitButton } from "@/components/action-submit-button";

export function EventCreateForm() {
  const [state, formAction] = useActionState(createEventAction, idleFormState);

  return (
    <form action={formAction} className="event-form">
      <label>
        <span>Titre</span>
        <input name="title" type="text" placeholder="Product Design Sprint" required minLength={3} />
      </label>

      <label>
        <span>Description</span>
        <textarea name="description" placeholder="Resume clair de l'evenement" required minLength={10} rows={4} />
      </label>

      <label>
        <span>Lieu</span>
        <input name="location" type="text" placeholder="Tunis Downtown Hub" required minLength={2} />
      </label>

      <div className="form-row">
        <label>
          <span>Date</span>
          <input name="startsAt" type="datetime-local" required />
        </label>

        <label>
          <span>Capacite</span>
          <input name="capacity" type="number" min={1} max={10000} defaultValue={30} required />
        </label>
      </div>

      {state.message ? <p className={state.status === "error" ? "form-feedback form-feedback-error" : "form-feedback form-feedback-success"}>{state.message}</p> : null}

      <ActionSubmitButton pendingLabel="Publication...">Publier l&apos;evenement</ActionSubmitButton>
    </form>
  );
}
