// Force (re)seed: `npm run db:seed`.
import { PrismaClient } from "@prisma/client";
import { seedAll, SEED_COUNTS } from "./seed-core";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Kindwell in-kind donations database...");
  await seedAll(prisma);
  console.log(
    `  ✓ ${SEED_COUNTS.users} users, ${SEED_COUNTS.nonprofits} nonprofits, ${SEED_COUNTS.catalog} catalog items, ${SEED_COUNTS.needs} needs, ${SEED_COUNTS.donations} donations, ${SEED_COUNTS.purchaseOrders} purchase orders`
  );
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
