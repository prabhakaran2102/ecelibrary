const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

const prisma = new PrismaClient();

const calculateFine = (borrowing, finePerDay) => {
    if (borrowing.status === 'RETURNED') return borrowing.fine;
    const today = new Date();
    if (today > borrowing.due_date) {
        const diffTime = Math.abs(today - borrowing.due_date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays * finePerDay;
    }
    return 0;
};

// Student: Get my books
router.get('/my', authenticate, async (req, res) => {
    try {
        const settings = await prisma.librarySettings.findUnique({ where: { id: 1 } });
        const borrowings = await prisma.borrowing.findMany({
            where: { student_id: req.user.id },
            include: { book: true },
            orderBy: { created_at: 'desc' }
        });

        // Update statuses dynamically
        const updated = await Promise.all(borrowings.map(async (b) => {
            let status = b.status;
            let fine = calculateFine(b, settings.fine_per_day);
            if (status === 'LENT' && new Date() > b.due_date) {
                status = 'OVERDUE';
            }
            return { ...b, status, fine };
        }));

        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Admin: Get all borrowings
router.get('/', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const queryStatus = req.query.status;
        let whereClause = {};
        if (queryStatus && queryStatus !== 'ALL') {
            whereClause.status = queryStatus;
        }

        const settings = await prisma.librarySettings.findUnique({ where: { id: 1 } });
        const borrowings = await prisma.borrowing.findMany({
            where: whereClause,
            include: { book: true, user: true },
            orderBy: { borrowed_date: 'desc' }
        });

        // Update statuses dynamically
        const updated = await Promise.all(borrowings.map(async (b) => {
            let status = b.status;
            let fine = calculateFine(b, settings.fine_per_day);
            if (status === 'LENT' && new Date() > b.due_date) {
                status = 'OVERDUE';
            }
            return { ...b, status, fine };
        }));

        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Admin: Return a book
router.put('/:id/return', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const borrowingId = Number(req.params.id);

        await prisma.$transaction(async (tx) => {
            const borrowing = await tx.borrowing.findUnique({ where: { id: borrowingId }, include: { book: true } });
            if (!borrowing || borrowing.status === 'RETURNED') throw new Error('Invalid or already returned');

            const settings = await tx.librarySettings.findUnique({ where: { id: 1 } });
            const fine = calculateFine(borrowing, settings.fine_per_day);

            // Mark as returned
            await tx.borrowing.update({
                where: { id: borrowingId },
                data: {
                    status: 'RETURNED',
                    returned_date: new Date(),
                    fine
                }
            });

            // Ensure we increment available quantity, and if availability is > 0, set status AVAILABLE
            const updatedBook = await tx.book.update({
                where: { id: borrowing.book_id },
                data: {
                    available_quantity: { increment: 1 }
                }
            });

            // If we now have some available, update to AVAILABLE status
            if (updatedBook.available_quantity > 0) {
                await tx.book.update({
                    where: { id: borrowing.book_id },
                    data: { status: 'AVAILABLE' }
                });
            }

            // Add Notification for pending students
            const pendingRequests = await tx.bookRequest.findMany({
                where: { book_id: borrowing.book_id, status: 'PENDING' }
            });

            for (const req of pendingRequests) {
                await tx.notification.create({
                    data: {
                        student_id: req.student_id,
                        book_id: borrowing.book_id,
                        message: `${updatedBook.title} is now available. Please check.`
                    }
                });
            }
        });

        res.json({ message: 'Book returned successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
