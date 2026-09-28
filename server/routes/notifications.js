const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const prisma = new PrismaClient();

// Get notifications for a user
router.get('/', authenticate, async (req, res) => {
    try {
        const limit = Number(req.query.limit) || 20;

        // Auto-generate notifications
        if (req.user.role === 'STUDENT') {
            const nearingBorrowings = await prisma.borrowing.findMany({
                where: {
                    student_id: req.user.id,
                    status: 'LENT',
                    due_date: { lte: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) }
                },
                include: { book: true }
            });

            for (const b of nearingBorrowings) {
                const msg = `Reminder: Book "${b.book.title}" is due soon! Please return it by ${new Date(b.due_date).toLocaleDateString()}.`;
                const existing = await prisma.notification.findFirst({ where: { student_id: req.user.id, message: msg } });
                if (!existing) {
                    await prisma.notification.create({ data: { student_id: req.user.id, message: msg, is_read: false } });
                }
            }
        } else if (req.user.role === 'ADMIN') {
            const overdueBorrowings = await prisma.borrowing.findMany({
                where: {
                    status: 'LENT',
                    due_date: { lt: new Date() }
                },
                include: { book: true, user: true }
            });

            for (const b of overdueBorrowings) {
                const msg = `OVERDUE ALERT: Book "${b.book.title}" is overdue (Holder: ${b.user.name} - ${b.user.register_number}). Due date was ${new Date(b.due_date).toLocaleDateString()}`;
                const existing = await prisma.notification.findFirst({ where: { student_id: req.user.id, message: msg } });
                if (!existing) {
                    await prisma.notification.create({ data: { student_id: req.user.id, message: msg, is_read: false } });
                }
            }
        }

        const notifications = await prisma.notification.findMany({
            where: { student_id: req.user.id },
            orderBy: { created_at: 'desc' },
            take: limit
        });
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Mark notification as read
router.put('/:id/read', authenticate, async (req, res) => {
    try {
        const notif = await prisma.notification.findUnique({ where: { id: Number(req.params.id) } });
        if (!notif || notif.student_id !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

        const updated = await prisma.notification.update({
            where: { id: Number(req.params.id) },
            data: { is_read: true }
        });
        res.json({ message: 'Marked as read' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Mark all as read
router.put('/read-all', authenticate, async (req, res) => {
    try {
        await prisma.notification.updateMany({
            where: { student_id: req.user.id, is_read: false },
            data: { is_read: true }
        });
        res.json({ message: 'All marked as read' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
