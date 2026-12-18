import { PrismaClient } from "../src/generated/prisma-current/client";
import { GYM_NAMES } from "../src/lib/constants";

const prisma = new PrismaClient();

const STAFF_NAMES = [
  "Varvouzos",
  "Giannis K",
  "Stella K",
  "Semina",
  "Anna",
  "Katerina",
  "Kiki",
];

async function main() {
  for (const name of GYM_NAMES) {
    await prisma.gym.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  for (const name of STAFF_NAMES) {
    await prisma.staffMember.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log("Seed complete: gyms and staff members are ready.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
