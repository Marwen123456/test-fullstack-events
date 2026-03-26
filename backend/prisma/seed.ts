import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existingEvents = await prisma.event.count();

  if (existingEvents > 0) {
    return;
  }

  const passwordHash = await bcrypt.hash("Password123!", 12);

  await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: {
      name: "Alice Martin",
      email: "alice@example.com",
      passwordHash,
    },
  });

  await prisma.event.createMany({
    data: [
      {
        title: "React Native Meetup",
        description: "Soiree technique autour de React Native, Expo et des patterns mobiles modernes.",
        location: "Tunis Downtown Hub",
        startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
        capacity: 80,
      },
      {
        title: "TypeScript for Teams",
        description: "Atelier pratique sur le typage, la validation runtime et les contrats d'API.",
        location: "Sfax Tech Space",
        startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
        capacity: 50,
      },
      {
        title: "Product Design Sprint",
        description: "Une journee de prototypage rapide pour imaginer et tester un parcours evenementiel.",
        location: "Remote",
        startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 12),
        capacity: 30,
      },
    ],
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
