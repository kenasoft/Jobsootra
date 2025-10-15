"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function updateFreePlanLimits() {
    console.log('🔄 Updating FREE plan subscription limits...');
    try {
        const result = await prisma.companySubscription.updateMany({
            where: {
                plan: client_1.SubscriptionPlan.FREE,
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
        const basicResult = await prisma.companySubscription.updateMany({
            where: {
                plan: client_1.SubscriptionPlan.BASIC,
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
                plan: client_1.SubscriptionPlan.PROFESSIONAL,
            },
            data: {
                candidateSearchLimit: 150,
                resumeDownloadLimit: 80,
                jobPostingLimit: 15,
                monthlyPrice: 4999,
            },
        });
        console.log(`✅ Updated ${proResult.count} PROFESSIONAL plan subscriptions`);
    }
    catch (error) {
        console.error('❌ Error updating subscriptions:', error);
        throw error;
    }
    finally {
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
//# sourceMappingURL=update-free-plan-limits.js.map