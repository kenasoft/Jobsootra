import { PrismaClient, SubscriptionPlan } from '@prisma/client';

const prisma = new PrismaClient();

async function updateFreePlanLimits() {
  console.log('🔄 Updating FREE plan subscription limits...');

  try {
    // Update all FREE plan subscriptions to new limits
    const result = await prisma.companySubscription.updateMany({
      where: {
        plan: SubscriptionPlan.FREE,
      },
      data: {
        candidateSearchLimit: 40,
        resumeDownloadLimit: 20,
        jobPostingLimit: 2,
      },
    });

    console.log(`✅ Updated ${result.count} FREE plan subscriptions`);
    console.log('New limits:');
    console.log('  - Candidate Searches: 40/month');
    console.log('  - Resume Downloads: 20/month');
    console.log('  - Active Job Postings: 2');

    // Also update BASIC and PROFESSIONAL plans
    const basicResult = await prisma.companySubscription.updateMany({
      where: {
        plan: SubscriptionPlan.BASIC,
      },
      data: {
        candidateSearchLimit: 80,
        resumeDownloadLimit: 40,
        jobPostingLimit: 8,
        monthlyPrice: 1999,
      },
    });
    console.log(`✅ Updated ${basicResult.count} BASIC plan subscriptions`);

    const proResult = await prisma.companySubscription.updateMany({
      where: {
        plan: SubscriptionPlan.PROFESSIONAL,
      },
      data: {
        candidateSearchLimit: 150,
        resumeDownloadLimit: 80,
        jobPostingLimit: 15,
        monthlyPrice: 4999,
      },
    });
    console.log(`✅ Updated ${proResult.count} PROFESSIONAL plan subscriptions`);

  } catch (error) {
    console.error('❌ Error updating subscriptions:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

updateFreePlanLimits()
  .then(() => {
    console.log('✅ Migration completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  });
