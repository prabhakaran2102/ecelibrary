const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function clearData() {
    console.log('Clearing dummy data...');

    try {
        // Delete all related records first
        await prisma.borrowing.deleteMany({});
        console.log('Cleared borrowing records');

        await prisma.bookRequest.deleteMany({});
        console.log('Cleared book requests');

        await prisma.notification.deleteMany({});
        console.log('Cleared notifications');

        // Delete all books
        await prisma.book.deleteMany({});
        console.log('Cleared books');

        // Kept all users as requested.
        console.log('User accounts remain intact.');

        console.log('Dummy data cleared successfully! Library settings and Admin account remain intact.');
    } catch (error) {
        console.error('Error clearing data:', error);
    } finally {
        await prisma.$disconnect();
    }
}

clearData();
