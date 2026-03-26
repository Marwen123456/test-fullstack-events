import request from "supertest";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = {
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
  event: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    delete: vi.fn(),
  },
  registration: {
    create: vi.fn(),
  },
};

vi.mock("../config/env.js", () => ({
  env: {
    PORT: 4000,
    JWT_SECRET: "12345678901234567890123456789012",
    ADMIN_API_KEY: "admin-key-123456",
    corsOrigins: ["http://localhost:3000"],
  },
}));

vi.mock("../lib/prisma.js", () => ({
  prisma: prismaMock,
}));

const { app } = await import("../app.js");

describe("API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns health status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("rejects invalid signup payload", async () => {
    const response = await request(app).post("/api/auth/signup").send({
      email: "bad-email",
      password: "short",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Invalid signup payload.");
  });

  it("returns unauthorized when signin email is unknown", async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce(null);

    const response = await request(app).post("/api/auth/signin").send({
      email: "nobody@example.com",
      password: "Password123",
    });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Invalid credentials.");
  });

  it("creates account and returns token on signup", async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce(null);
    prismaMock.user.create.mockResolvedValueOnce({
      id: "user-signup",
      name: "Marwen",
      email: "marwen@example.com",
      passwordHash: "hashed-value",
    });

    const response = await request(app).post("/api/auth/signup").send({
      name: "Marwen",
      email: "marwen@example.com",
      password: "Password123",
    });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe("marwen@example.com");
    expect(typeof response.body.token).toBe("string");
    expect(response.body.token.length).toBeGreaterThan(16);
  });

  it("returns token on signin with valid credentials", async () => {
    vi.spyOn(bcrypt, "compare").mockResolvedValueOnce(true);

    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: "user-signin",
      name: "John Doe",
      email: "john@example.com",
      passwordHash: "fake-hash",
    });

    const response = await request(app).post("/api/auth/signin").send({
      email: "john@example.com",
      password: "Password123",
    });

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe("john@example.com");
    expect(typeof response.body.token).toBe("string");
  });

  it("blocks event creation without admin key", async () => {
    const response = await request(app).post("/api/events").send({
      title: "Hackday",
      description: "Description suffisamment longue.",
      location: "Tunis",
      startsAt: new Date().toISOString(),
      capacity: 50,
    });

    expect(response.status).toBe(403);
    expect(response.body.message).toBe("Admin access required.");
  });

  it("blocks event registration without token", async () => {
    const response = await request(app).post("/api/events/event-1/register");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Authentication required.");
  });

  it("returns conflict when event capacity is reached", async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce(null);
    prismaMock.user.create.mockResolvedValueOnce({
      id: "user-1",
      name: "Alice Example",
      email: "alice@example.com",
      passwordHash: "hashed",
    });
    prismaMock.event.findUnique.mockResolvedValueOnce({
      id: "event-1",
      title: "Full Event",
      description: "Desc",
      location: "Remote",
      startsAt: new Date(),
      capacity: 2,
      _count: {
        registrations: 2,
      },
    });

    const signup = await request(app).post("/api/auth/signup").send({
      name: "Alice Example",
      email: "alice@example.com",
      password: "Password123",
    });

    const response = await request(app)
      .post("/api/events/event-1/register")
      .set("Authorization", `Bearer ${signup.body.token}`);

    expect(signup.status).toBe(201);
    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Event is already full.");
  });

  it("registers a user to an event when capacity is available", async () => {
    const token = jwt.sign(
      {
        email: "alice@example.com",
        name: "Alice",
      },
      "12345678901234567890123456789012",
      {
        subject: "user-42",
        expiresIn: "7d",
      },
    );

    prismaMock.event.findUnique.mockResolvedValueOnce({
      id: "event-ok",
      title: "TypeScript Meetup",
      description: "Desc",
      location: "Tunis",
      startsAt: new Date(),
      capacity: 20,
      _count: {
        registrations: 3,
      },
    });

    prismaMock.registration.create.mockResolvedValueOnce({
      id: "registration-1",
      eventId: "event-ok",
      userId: "user-42",
      createdAt: new Date(),
    });

    const response = await request(app).post("/api/events/event-ok/register").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(201);
    expect(response.body.eventId).toBe("event-ok");
    expect(response.body.userId).toBe("user-42");
  });
});
