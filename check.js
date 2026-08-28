const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const doc = await prisma.doctorProfile.findUnique({where: {id: 'cmtb56m490005b76ktcb18tjc'}});
  console.log('DocProfile by id:', !!doc);
  const docByUserId = await prisma.doctorProfile.findFirst({where: {userId: 'cmtb56m490005b76ktcb18tjc'}});
  console.log('DocProfile by userId:', !!docByUserId);
}
main().finally(() => prisma.$disconnect());
