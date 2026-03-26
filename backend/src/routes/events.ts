import { Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAdminKey } from "../middleware/admin.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const eventSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(500),
  location: z.string().trim().min(2).max(120),
  startsAt: z.string().datetime(),
  capacity: z.coerce.number().int().min(1).max(10000),
});

router.get("/", async (_request, response) => {
  const events = await prisma.event.findMany({
    orderBy: { startsAt: "asc" },
    include: {
      _count: {
        select: { registrations: true },
      },
    },
  });

  return response.json(
    events.map((event) => ({
      id: event.id,
      title: event.title,
      description: event.description,
      location: event.location,
      startsAt: event.startsAt,
      capacity: event.capacity,
      registrationCount: event._count.registrations,
    })),
  );
});

router.get("/:eventId", async (request, response) => {
  const params = z.object({ eventId: z.string().min(1) }).safeParse(request.params);

  if (!params.success) {
    return response.status(400).json({ message: "Invalid event id." });
  }

  const event = await prisma.event.findUnique({
    where: { id: params.data.eventId },
    include: {
      _count: {
        select: { registrations: true },
      },
    },
  });

  if (!event) {
    return response.status(404).json({ message: "Event not found." });
  }

  return response.json({
    id: event.id,
    title: event.title,
    description: event.description,
    location: event.location,
    startsAt: event.startsAt,
    capacity: event.capacity,
    registrationCount: event._count.registrations,
  });
});

router.get("/:eventId/attendees", requireAdminKey, async (request, response) => {
  const params = z.object({ eventId: z.string().min(1) }).safeParse(request.params);

  if (!params.success) {
    return response.status(400).json({ message: "Invalid event id." });
  }

  const event = await prisma.event.findUnique({
    where: { id: params.data.eventId },
    include: {
      registrations: {
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!event) {
    return response.status(404).json({ message: "Event not found." });
  }

  return response.json({
    eventId: event.id,
    attendees: event.registrations.map((registration) => ({
      id: registration.user.id,
      name: registration.user.name,
      email: registration.user.email,
      registeredAt: registration.createdAt,
    })),
  });
});

router.post("/", requireAdminKey, async (request, response) => {
  const parsedBody = eventSchema.safeParse(request.body);

  if (!parsedBody.success) {
    return response.status(400).json({ message: "Invalid event payload.", errors: parsedBody.error.flatten() });
  }

  const event = await prisma.event.create({
    data: {
      ...parsedBody.data,
      startsAt: new Date(parsedBody.data.startsAt),
    },
  });

  return response.status(201).json(event);
});

router.delete("/:eventId", requireAdminKey, async (request, response) => {
  const params = z.object({ eventId: z.string().min(1) }).safeParse(request.params);

  if (!params.success) {
    return response.status(400).json({ message: "Invalid event id." });
  }

  const event = await prisma.event.findUnique({ where: { id: params.data.eventId } });

  if (!event) {
    return response.status(404).json({ message: "Event not found." });
  }

  await prisma.event.delete({ where: { id: params.data.eventId } });
  return response.status(204).send();
});

router.post("/:eventId/register", requireAuth, async (request, response) => {
  const params = z.object({ eventId: z.string().min(1) }).safeParse(request.params);

  if (!params.success || !request.user) {
    return response.status(400).json({ message: "Invalid registration request." });
  }

  const event = await prisma.event.findUnique({
    where: { id: params.data.eventId },
    include: {
      _count: {
        select: { registrations: true },
      },
    },
  });

  if (!event) {
    return response.status(404).json({ message: "Event not found." });
  }

  if (event._count.registrations >= event.capacity) {
    return response.status(409).json({ message: "Event is already full." });
  }

  try {
    const registration = await prisma.registration.create({
      data: {
        eventId: event.id,
        userId: request.user.id,
      },
    });

    return response.status(201).json({
      id: registration.id,
      eventId: registration.eventId,
      userId: registration.userId,
      createdAt: registration.createdAt,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return response.status(409).json({ message: "User is already registered for this event." });
    }

    throw error;
  }
});

export const eventsRouter = router;
