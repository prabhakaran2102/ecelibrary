const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

const prisma = new PrismaClient();

// Get Student Requests
router.get('/', authenticate, async (req, res) => {
    try {
        const requests = await prisma.bookRequest.findMany({
            where: { student_id: req.user.id },
            include: { book: true },
            orderBy: { created_at: 'desc' }
        });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Student Request a Book
router.post('/', authenticate, async (req, res) => {
    try {
        const { book_id } = req.body;

        // 1. Check account active
        const user = await prisma.user.findUnique({ where: { id: req.user.id } });
        if (!user.active) return res.status(400).json({ message: 'Account is inactive' });

        // 2. Max books limit
        const settings = await prisma.librarySettings.findUnique({ where: { id: 1 } });
        const currentLentCount = await prisma.borrowing.count({
            where: { student_id: req.user.id, status: { in: ['LENT', 'OVERDUE'] } }
        });
        if (currentLentCount >= settings.max_books_per_student) {
            return res.status(400).json({ message: 'Maximum book limit reached' });
        }

        // 3. Already has book
        const alreadyBorrowed = await prisma.borrowing.findFirst({
            where: { student_id: req.user.id, book_id, status: { in: ['LENT', 'OVERDUE'] } }
        });
        if (alreadyBorrowed) return res.status(400).json({ message: 'You already have this book' });

        // 4. Already requested
        const alreadyRequested = await prisma.bookRequest.findFirst({
            where: { student_id: req.user.id, book_id, status: 'PENDING' }
        });
        if (alreadyRequested) return res.status(400).json({ message: 'You already have a pending request for this book' });

        // 5. Book available
        const book = await prisma.book.findUnique({ where: { id: book_id } });
        if (!book || book.status !== 'AVAILABLE') {
            return res.status(400).json({ message: 'Book is currently unavailable' });
        }

        const request = await prisma.bookRequest.create({
            data: {
                student_id: req.user.id,
                book_id
            }
        });

        // Notify Admins
        const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
        if (admins.length > 0) {
            await Promise.all(admins.map(a =>
                prisma.notification.create({
                    data: {
                        student_id: a.id,
                        message: `New Request: ${user.name} (${user.register_number}) has requested the book "${book.title}".`
                    }
                })
            ));
        }

        res.status(201).json(request);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Admin: Get all requests grouped by book
router.get('/books', authenticate, authorizeAdmin, async (req, res) => {
    try {
        // Return books that have pending or approved requests
        const booksWithRequests = await prisma.book.findMany({
            where: {
                requests: {
                    some: { status: { in: ['PENDING', 'APPROVED'] } }
                }
            },
            include: {
                _count: {
                    select: { requests: { where: { status: { in: ['PENDING', 'APPROVED'] } } } }
                }
            }
        });
        res.json(booksWithRequests);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Admin: Get request queue for a specific book
router.get('/book/:bookId', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const requests = await prisma.bookRequest.findMany({
            where: { book_id: Number(req.params.bookId), status: { in: ['PENDING', 'APPROVED'] } },
            include: { user: true, book: true },
            orderBy: { request_date: 'asc' } // Chronological
        });
        // Add current books count for each student
        const enriched = await Promise.all(requests.map(async (reqItem) => {
            const count = await prisma.borrowing.count({
                where: { student_id: reqItem.student_id, status: { in: ['LENT', 'OVERDUE'] } }
            });
            return { ...reqItem, user: { ...reqItem.user, current_books_count: count } };
        }));

        res.json(enriched);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Admin: Approve Request
router.put('/:id/approve', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const requestId = Number(req.params.id);

        await prisma.$transaction(async (tx) => {
            const request = await tx.bookRequest.findUnique({ where: { id: requestId }, include: { book: true } });
            if (!request || request.status !== 'PENDING') throw new Error('Invalid request or not pending');

            // Check max limit
            const settings = await tx.librarySettings.findUnique({ where: { id: 1 } });
            const currentLentCount = await tx.borrowing.count({
                where: { student_id: request.student_id, status: { in: ['LENT', 'OVERDUE'] } }
            });
            if (currentLentCount >= settings.max_books_per_student) throw new Error('Maximum book limit reached for student');

            // Check book availability
            if (request.book.status !== 'AVAILABLE') throw new Error('Book is not available');

            const alreadyBorrowed = await tx.borrowing.findFirst({
                where: { student_id: request.student_id, book_id: request.book_id, status: { in: ['LENT', 'OVERDUE'] } }
            });
            if (alreadyBorrowed) throw new Error('Student already has this book');

            const pickupDeadline = new Date();
            pickupDeadline.setHours(pickupDeadline.getHours() + 48); // 48-hour pickup deadline

            // Update request to APPROVED and set deadline
            await tx.bookRequest.update({
                where: { id: requestId },
                data: {
                    status: 'APPROVED',
                    pickup_deadline: pickupDeadline
                }
            });

            const newQuantity = request.book.available_quantity - 1;
            const bookUpdateData = { available_quantity: { decrement: 1 } };

            if (newQuantity === 0) {
                bookUpdateData.status = 'LENT'; // Hide from available requests
            }

            // Update Book stock and conditional status
            await tx.book.update({
                where: { id: request.book_id },
                data: bookUpdateData
            });

            // Create notification for the approved user
            await tx.notification.create({
                data: {
                    student_id: request.student_id,
                    message: `Congratulations! Your request for "${request.book.title}" has been APPROVED. Please collect it from the library.`
                }
            });

            // Reject all other pending requests for the SAME book ONLY if stock reaches exactly 0
            if (newQuantity === 0) {
                const otherRequests = await tx.bookRequest.findMany({
                    where: { book_id: request.book_id, status: 'PENDING' }
                });

                await tx.bookRequest.updateMany({
                    where: { book_id: request.book_id, status: 'PENDING' },
                    data: { status: 'REJECTED', rejection_reason: 'Book was issued to another student.' }
                });

                // Create notifications for the bulk-rejected users
                if (otherRequests.length > 0) {
                    await Promise.all(otherRequests.map(req =>
                        tx.notification.create({
                            data: {
                                student_id: req.student_id,
                                message: `We're sorry. Your request for "${request.book.title}" was REJECTED because the final copy was issued to someone else.`
                            }
                        })
                    ));
                }
            }
        });

        res.json({ message: 'Request approved successfully.' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Admin: Issue Approved Request (Student collects book)
router.put('/:id/issue', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const requestId = Number(req.params.id);

        await prisma.$transaction(async (tx) => {
            const request = await tx.bookRequest.findUnique({ where: { id: requestId } });
            if (!request || request.status !== 'APPROVED') throw new Error('Invalid request or not approved');

            const settings = await tx.librarySettings.findUnique({ where: { id: 1 } });
            const dueDate = new Date();
            dueDate.setDate(dueDate.getDate() + settings.borrowing_days);

            // Update request to ISSUED
            await tx.bookRequest.update({
                where: { id: requestId },
                data: { status: 'ISSUED' }
            });

            // Create Borrowing record
            await tx.borrowing.create({
                data: {
                    student_id: request.student_id,
                    book_id: request.book_id,
                    due_date: dueDate,
                    status: 'LENT'
                }
            });
        });

        res.json({ message: 'Book issued successfully.' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Admin: Unclaim Approved Request (Student failed to collect)
router.put('/:id/unclaim', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const requestId = Number(req.params.id);

        await prisma.$transaction(async (tx) => {
            const request = await tx.bookRequest.findUnique({ where: { id: requestId }, include: { book: true } });
            if (!request || request.status !== 'APPROVED') throw new Error('Invalid request or not approved');

            // Revert book stock
            await tx.book.update({
                where: { id: request.book_id },
                data: {
                    available_quantity: { increment: 1 },
                    status: 'AVAILABLE' // Even if it was LENT because it hit 0, we now have 1 back
                }
            });

            // Set request to UNCLAIMED
            await tx.bookRequest.update({
                where: { id: requestId },
                data: { status: 'UNCLAIMED' }
            });

            // Notify user
            await tx.notification.create({
                data: {
                    student_id: request.student_id,
                    message: `Your requested book "${request.book.title}" was not collected in time and has been returned to stock.`
                }
            });
        });

        res.json({ message: 'Request marked as unclaimed.' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


// Admin: Reject Request
router.put('/:id/reject', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const { reason } = req.body;
        const request = await prisma.bookRequest.update({
            where: { id: Number(req.params.id) },
            data: { status: 'REJECTED', rejection_reason: reason || 'Rejected by Admin' },
            include: { book: true }
        });

        // Notify the rejected user
        await prisma.notification.create({
            data: {
                student_id: request.student_id,
                message: `Your request for "${request.book.title}" was REJECTED. Reason: ${reason || 'Rejected by Admin'}`
            }
        });
        res.json(request);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
