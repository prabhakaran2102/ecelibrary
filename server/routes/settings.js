const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

const prisma = new PrismaClient();

// Get settings
router.get('/', authenticate, async (req, res) => {
    try {
        const settings = await prisma.librarySettings.findUnique({ where: { id: 1 } });
        res.json(settings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update settings (Admin only)
router.put('/', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const settings = await prisma.librarySettings.update({
            where: { id: 1 },
            data: req.body
        });
        res.json(settings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
