import { getAttendees, getEvents, type Attendee } from "@/lib/api";
import { EventCreateForm } from "@/components/event-create-form";
import { EventDeleteForm } from "@/components/event-delete-form";

type AttendeeState = {
  attendees: Attendee[];
  error: string | null;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function HomePage() {
  let events = [] as Awaited<ReturnType<typeof getEvents>>;
  let dashboardError: string | null = null;

  try {
    events = await getEvents();
  } catch (error) {
    dashboardError = error instanceof Error ? error.message : "Impossible de charger les evenements.";
  }

  const attendeeLists = await Promise.all(
    events.map(async (event) => {
      try {
        return [event.id, { attendees: await getAttendees(event.id), error: null } satisfies AttendeeState] as const;
      } catch {
        return [event.id, { attendees: [], error: "Impossible de charger les inscrits pour cet evenement." } satisfies AttendeeState] as const;
      }
    }),
  );
  const attendeesByEvent = new Map<string, AttendeeState>(attendeeLists);

  return (
    <main className="page-shell">
      <section className="hero-panel">
        <p className="eyebrow">Administration web</p>
        <h1>Events Control Room</h1>
        <p className="hero-copy">
          Une interface d&apos;exploitation simple pour creer des evenements, suivre le remplissage et consulter les clients inscrits.
        </p>
      </section>

      <section className="grid-layout">
        <article className="card form-card">
          <div className="section-heading">
            <p className="eyebrow">Nouveau</p>
            <h2>Ajouter un evenement</h2>
          </div>

          <EventCreateForm />
        </article>

        <section className="list-panel">
          <div className="section-heading">
            <p className="eyebrow">Catalogue</p>
            <h2>Evenements disponibles</h2>
          </div>

          {dashboardError ? (
            <article className="card empty-state warning-state">
              <p>{dashboardError}</p>
            </article>
          ) : null}

          {events.length === 0 ? (
            <article className="card empty-state">
              <p>Aucun evenement remonte depuis l&apos;API. Verifiez la configuration de l&apos;environnement puis rechargez la page.</p>
            </article>
          ) : (
            <div className="event-grid">
              {events.map((event) => {
                const attendeeState = attendeesByEvent.get(event.id) ?? { attendees: [], error: null };
                const attendees = attendeeState.attendees;

                return (
                  <article key={event.id} className="card event-card">
                    <div className="card-header">
                      <div>
                        <p className="event-meta">{formatDate(event.startsAt)}</p>
                        <h3>{event.title}</h3>
                      </div>

                      <EventDeleteForm eventId={event.id} />
                    </div>

                    <p className="event-description">{event.description}</p>

                    <div className="stats-row">
                      <span>{event.location}</span>
                      <span>
                        {event.registrationCount}/{event.capacity} inscrits
                      </span>
                    </div>

                    <div className="attendees-block">
                      <div className="attendees-header">
                        <h4>Clients inscrits</h4>
                        <span>{attendees.length}</span>
                      </div>

                      {attendeeState.error ? <p className="inline-feedback inline-feedback-error">{attendeeState.error}</p> : null}

                      {attendees.length === 0 ? (
                        <p className="muted">Aucune inscription pour cet evenement.</p>
                      ) : (
                        <ul className="attendee-list">
                          {attendees.map((attendee) => (
                            <li key={attendee.id}>
                              <strong>{attendee.name}</strong>
                              <span>{attendee.email}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
