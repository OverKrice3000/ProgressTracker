import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const [, , username, confirmFlag] = process.argv;

  if (!username) {
    console.error("Usage: npm run user:delete -- <username> [--yes]");
    process.exit(1);
  }

  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      createdAt: true,
      _count: { select: { tasks: true, progressLogs: true } },
    },
  });
  if (!user) {
    console.error(`User "${username}" not found.`);
    process.exit(1);
  }

  console.log("User to delete (with all their tasks, progress logs and settings):");
  console.log(user);

  if (confirmFlag !== "--yes") {
    console.log("Dry run. Re-run with --yes to delete permanently.");
    return;
  }

  await prisma.user.delete({ where: { id: user.id } });
  console.log(`User "${username}" deleted.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
