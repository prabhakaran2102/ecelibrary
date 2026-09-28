const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

const prisma = new PrismaClient();

const getReportData = async (month, year) => {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const borrowings = await prisma.borrowing.findMany({
        where: {
            borrowed_date: {
                gte: startDate,
                lte: endDate
            }
        },
        include: {
            book: true,
            user: true
        }
    });

    const settings = await prisma.librarySettings.findUnique({ where: { id: 1 } });

    let totalBorrowed = borrowings.length;
    let totalReturned = 0;
    let currentlyLent = 0;
    let overdueBooks = 0;
    let totalFine = 0;

    const enrichedBorrowings = borrowings.map(b => {
        let status = b.status;
        let fine = b.status === 'RETURNED' ? b.fine : 0;

        if (status !== 'RETURNED' && new Date() > b.due_date) {
            status = 'OVERDUE';
            const diffDays = Math.ceil(Math.abs(new Date() - b.due_date) / (1000 * 60 * 60 * 24));
            fine = diffDays * settings.fine_per_day;
            overdueBooks++;
        } else if (status === 'RETURNED') {
            totalReturned++;
            totalFine += fine;
        } else if (status === 'LENT') {
            currentlyLent++;
        }

        return {
            bookName: b.book.title,
            studentName: b.user.name,
            registerNumber: b.user.register_number,
            department: b.user.department,
            givenDate: b.borrowed_date,
            dueDate: b.due_date,
            returnedDate: b.returned_date,
            status,
            fine
        };
    });

    return {
        borrowings: enrichedBorrowings,
        summary: { totalBorrowed, totalReturned, currentlyLent, overdueBooks, totalFine }
    };
};

// JSON Report
router.get('/monthly', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const { month, year } = req.query;
        if (!month || !year) return res.status(400).json({ message: 'Month and year required' });
        const data = await getReportData(Number(month), Number(year));
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PDF Report
router.get('/monthly/pdf', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const { month, year } = req.query;
        const { borrowings, summary } = await getReportData(Number(month), Number(year));

        const doc = new PDFDocument({ margin: 30, size: 'A4' });
        let filename = `Library_Report_${month}_${year}.pdf`;
        res.setHeader('Content-disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-type', 'application/pdf');

        doc.pipe(res);

        // Title
        doc.fontSize(20).text(`Library Monthly Report - ${month}/${year}`, { align: 'center' });
        doc.moveDown();

        // Summary
        doc.fontSize(14).text('Summary');
        doc.fontSize(10).text(`Total Borrowed: ${summary.totalBorrowed}`);
        doc.text(`Total Returned: ${summary.totalReturned}`);
        doc.text(`Currently Lent: ${summary.currentlyLent}`);
        doc.text(`Overdue Books: ${summary.overdueBooks}`);
        doc.text(`Total Fine Collected: Rs. ${summary.totalFine}`);
        doc.moveDown();

        // Table Header
        doc.fontSize(14).text('Borrowing Records');
        doc.moveDown(0.5);

        // Simplistic table rendering
        borrowings.forEach((b, i) => {
            doc.fontSize(10).text(`${i + 1}. ${b.bookName} - ${b.studentName} (${b.registerNumber}) | Status: ${b.status} | Fine: ${b.fine}`);
            doc.fontSize(8).text(`   Given: ${b.givenDate.toLocaleDateString()} | Due: ${b.dueDate.toLocaleDateString()} | Returned: ${b.returnedDate ? b.returnedDate.toLocaleDateString() : 'N/A'}`);
            doc.moveDown(0.5);
        });

        doc.end();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Excel Report
router.get('/monthly/excel', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const { month, year } = req.query;
        const { borrowings, summary } = await getReportData(Number(month), Number(year));

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Report');

        worksheet.columns = [
            { header: 'Book Name', key: 'bookName', width: 25 },
            { header: 'Student Name', key: 'studentName', width: 20 },
            { header: 'Register Number', key: 'registerNumber', width: 15 },
            { header: 'Department', key: 'department', width: 15 },
            { header: 'Given Date', key: 'givenDate', width: 15 },
            { header: 'Due Date', key: 'dueDate', width: 15 },
            { header: 'Returned Date', key: 'returnedDate', width: 15 },
            { header: 'Status', key: 'status', width: 15 },
            { header: 'Fine', key: 'fine', width: 10 }
        ];

        borrowings.forEach(row => {
            worksheet.addRow({
                ...row,
                givenDate: row.givenDate.toLocaleDateString(),
                dueDate: row.dueDate.toLocaleDateString(),
                returnedDate: row.returnedDate ? row.returnedDate.toLocaleDateString() : 'N/A'
            });
        });

        worksheet.addRow([]);
        worksheet.addRow(['SUMMARY']);
        worksheet.addRow(['Total Borrowed', summary.totalBorrowed]);
        worksheet.addRow(['Total Returned', summary.totalReturned]);
        worksheet.addRow(['Currently Lent', summary.currentlyLent]);
        worksheet.addRow(['Overdue Books', summary.overdueBooks]);
        worksheet.addRow(['Total Fine', summary.totalFine]);

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=Library_Report_${month}_${year}.xlsx`);

        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
