const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { authenticate } = require('../middleware/auth');
require('dotenv').config();

const prisma = new PrismaClient();

// Student Registration
router.post('/student/register', async (req, res) => {
    try {
        const { name, register_number, year, department, password } = req.body;

        // Check if exists
        const existing = await prisma.user.findUnique({ where: { register_number } });
        if (existing) return res.status(400).json({ message: 'Student already exists' });

        const password_hash = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                name,
                // Make email something unique for student since it's required to be unique
                email: `${register_number}@student.com`,
                register_number,
                year,
                department,
                password_hash,
                role: 'STUDENT',
            }
        });

        res.status(201).json({ message: 'Registered successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Student Login
router.post('/student/login', async (req, res) => {
    try {
        const { register_number, password } = req.body;
        const user = await prisma.user.findUnique({ where: { register_number } });

        if (!user || user.role !== 'STUDENT') {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(400).json({ message: 'Invalid credentials' });
        if (!user.active) return res.status(400).json({ message: 'Account is inactive' });

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, user: { id: user.id, name: user.name, role: user.role, register_number: user.register_number } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Admin Login
router.post('/admin/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user || user.role !== 'ADMIN') {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, user: { id: user.id, name: user.name, role: user.role, email: user.email } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Profile endpoints
router.get('/profile', authenticate, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: { id: true, name: true, email: true, register_number: true, year: true, department: true, role: true }
        });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/profile', authenticate, async (req, res) => {
    try {
        const { name, year, department, register_number } = req.body;
        // Do not allow changing register number if it already exists and belongs to someone else
        if (register_number) {
            const existing = await prisma.user.findUnique({ where: { register_number } });
            if (existing && existing.id !== req.user.id) {
                return res.status(400).json({ message: "Register number already in use" });
            }
        }

        const user = await prisma.user.update({
            where: { id: req.user.id },
            data: { name, year, department, register_number, email: `${register_number}@student.com` }
        });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/change-password', authenticate, async (req, res) => {
    try {
        const { old_password, new_password } = req.body;
        const user = await prisma.user.findUnique({ where: { id: req.user.id } });
        const valid = await bcrypt.compare(old_password, user.password_hash);
        if (!valid) return res.status(400).json({ message: "Invalid old password" });

        const password_hash = await bcrypt.hash(new_password, 10);
        await prisma.user.update({ where: { id: req.user.id }, data: { password_hash } });
        res.json({ message: "Password updated" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
