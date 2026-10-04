const cron = require('node-cron');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Run every hour at minute 0 (can be tested with * * * * * for every minute if needed)
cron.schedule('0 * * * *', async () => {
    try {
        console.log('[Cron] Running auto-expiry check for unclaimed book requests...');
        const now = new Date();

        // Find all approved requests where pickup_deadline is in the past
        const expiredRequests = await prisma.bookRequest.findMany({
            where: {
                status: 'APPROVED',
                pickup_deadline: {
                    lt: now
                }
            },
            include: { book: true }
        });

        if (expiredRequests.length === 0) {
            return;
        }

        console.log(`[Cron] Found ${expiredRequests.length} expired requests. Processing...`);

        for (const req of expiredRequests) {
            await prisma.$transaction(async (tx) => {
                // Revert book stock
                await tx.book.update({
                    where: { id: req.book_id },
                    data: {
                        available_quantity: { increment: 1 },
                        status: 'AVAILABLE'
                    }
                });

                // Set request to UNCLAIMED
                await tx.bookRequest.update({
                    where: { id: req.id },
                    data: { status: 'UNCLAIMED' }
                });

                // Notify user
                await tx.notification.create({
                    data: {
                        student_id: req.student_id,
                        message: `Your requested book "${req.book.title}" was not collected within the 48-hour window and has been returned to stock.`
                    }
                });
            });
            console.log(`[Cron] Processed expired request ID ${req.id} for book ${req.book.title}`);
        }
    } catch (error) {
        console.error('[Cron Error] Failed to process auto-expiry:', error);
    }
});

console.log('Cron service initialized.');
