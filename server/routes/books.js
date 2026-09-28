const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

const prisma = new PrismaClient();

// Get all books
router.get('/', async (req, res) => {
    try {
        const books = await prisma.book.findMany({
            where: { active: true },
            orderBy: { created_at: 'desc' }
        });
        res.json(books);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get a single book
router.get('/:id', async (req, res) => {
    try {
        const book = await prisma.book.findUnique({ where: { id: Number(req.params.id) } });
        if (!book) return res.status(404).json({ message: 'Book not found' });
        res.json(book);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Admin: Add a book
router.post('/', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const book = await prisma.book.create({
            data: {
                ...req.body,
                available_quantity: req.body.quantity
            }
        });
        res.status(201).json(book);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Admin: Update a book
router.put('/:id', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const bookId = Number(req.params.id);
        const existing = await prisma.book.findUnique({ where: { id: bookId } });
        if (!existing) return res.status(404).json({ message: 'Book not found' });

        // Calculate new available quantity if quantity is changed
        let newAvail = existing.available_quantity;
        if (req.body.quantity !== undefined && req.body.quantity !== existing.quantity) {
            const diff = req.body.quantity - existing.quantity;
            newAvail = existing.available_quantity + diff;
        }

        const book = await prisma.book.update({
            where: { id: bookId },
            data: {
                ...req.body,
                available_quantity: newAvail
            }
        });
        res.json(book);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Admin: Deactivate a book (logical delete)
router.delete('/:id', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const bookId = Number(req.params.id);

        let bookTitle = '';
        await prisma.$transaction(async (tx) => {
            const book = await tx.book.update({
                where: { id: bookId },
                data: { active: false, status: 'UNAVAILABLE' }
            });
            bookTitle = book.title;

            // Reject all pending requests
            const pending = await tx.bookRequest.findMany({ where: { book_id: bookId, status: 'PENDING' } });

            if (pending.length > 0) {
                await tx.bookRequest.updateMany({
                    where: { book_id: bookId, status: 'PENDING' },
                    data: { status: 'REJECTED', rejection_reason: 'Book has been removed from catalog' }
                });

                await Promise.all(pending.map(p => tx.notification.create({
                    data: {
                        student_id: p.student_id,
                        message: `Your request for "${book.title}" was cancelled because the book was formally removed from the library catalog.`
                    }
                })));
            }
        });

        res.json({ message: `Book "${bookTitle}" deactivated and requests cancelled` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
