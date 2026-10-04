const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Vercel Cron Endpoint (Called periodically by Vercel)
router.get('/', async (req, res) => {
    try {
        console.log('[Cron API] Running auto-expiry check for unclaimed book requests...');

        // Optional Security: Verify if the request came from Vercel using a secret token
        if (process.env.CRON_SECRET && req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const now = new Date();
        const expiredRequests = await prisma.bookRequest.findMany({
            where: {
                status: 'APPROVED',
                pickup_deadline: { lt: now }
            },
            include: { book: true }
        });

        if (expiredRequests.length === 0) {
            return res.json({ message: 'No expired requests found.' });
        }

        console.log(`[Cron API] Found ${expiredRequests.length} expired requests. Processing...`);

        for (const reqObj of expiredRequests) {
            await prisma.$transaction(async (tx) => {
                await tx.book.update({
                    where: { id: reqObj.book_id },
                    data: { available_quantity: { increment: 1 }, status: 'AVAILABLE' }
                });
                await tx.bookRequest.update({
                    where: { id: reqObj.id },
                    data: { status: 'UNCLAIMED' }
                });
                await tx.notification.create({
                    data: {
                        student_id: reqObj.student_id,
                        message: `Your requested book "${reqObj.book.title}" was not collected within the 48-hour window and has been returned to stock.`
                    }
                });
            });
            console.log(`[Cron API] Processed expired request ID ${reqObj.id} for book ${reqObj.book.title}`);
        }
        res.json({ message: `Processed ${expiredRequests.length} expired requests.` });
    } catch (error) {
        console.error('[Cron API Error]', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
