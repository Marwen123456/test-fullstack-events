import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";

const router = Router();

const authSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().email().transform((email) => email.toLowerCase()),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/[A-Z]/, "Password must include an uppercase letter.")
    .regex(/[a-z]/, "Password must include a lowercase letter.")
    .regex(/[0-9]/, "Password must include a number."),
});

router.post("/signup", async (request, response) => {
  const parsedBody = authSchema.safeParse(request.body);

  if (!parsedBody.success || !parsedBody.data.name) {
    return response.status(400).json({ message: "Invalid signup payload.", errors: parsedBody.success ? undefined : parsedBody.error.flatten() });
  }

  const { name, email, password } = parsedBody.data;
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    return response.status(409).json({ message: "An account already exists with this email." });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    },
  });

  const token = jwt.sign({ email: user.email, name: user.name }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: "7d",
  });

  return response.status(201).json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  });
});

router.post("/signin", async (request, response) => {
  const parsedBody = authSchema.omit({ name: true }).safeParse(request.body);

  if (!parsedBody.success) {
    return response.status(400).json({ message: "Invalid signin payload.", errors: parsedBody.error.flatten() });
  }

  const { email, password } = parsedBody.data;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return response.status(401).json({ message: "Invalid credentials." });
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    return response.status(401).json({ message: "Invalid credentials." });
  }

  const token = jwt.sign({ email: user.email, name: user.name }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: "7d",
  });

  return response.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  });
});

export const authRouter = router;
