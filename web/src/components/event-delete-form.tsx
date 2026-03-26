"use client";

import { useActionState } from "react";
import { deleteEventAction, idleFormState } from "@/app/actions";
import { ActionSubmitButton } from "@/components/action-submit-button";

export function EventDeleteForm({ eventId }: { eventId: string }) {
  const [state, formAction] = useActionState(deleteEventAction, idleFormState);

  return (
    <div className="delete-form-block">
      <form action={formAction}>
        <input type="hidden" name="eventId" value={eventId} />
        <ActionSubmitButton className="danger-button" pendingLabel="Suppression...">
          Supprimer
        </ActionSubmitButton>
      </form>
      {state.message ? <p className={state.status === "error" ? "inline-feedback inline-feedback-error" : "inline-feedback inline-feedback-success"}>{state.message}</p> : null}
    </div>
  );
}
