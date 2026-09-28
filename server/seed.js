const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create Library Settings
  const settings = await prisma.librarySettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      max_books_per_student: 3,
      borrowing_days: 14,
      fine_per_day: 5,
    },
  });
  console.log('Library Settings initialized:', settings);

  // Create Admin
  const adminEmail = 'srmecelibrarian@gmail.com';
  const adminPassword = await bcrypt.hash('srmmcetecelibrarian', 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'Admin Librarian',
      email: adminEmail,
      password_hash: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log('Admin account initialized:', admin.email);

  // Create Sample Books
  const sampleBooks = [
    { title: 'Java Programming', author: 'James Gosling', category: 'Computer Science', isbn: '978-0134685991', quantity: 5, available_quantity: 5 },
    { title: 'Database Management Systems', author: 'Raghu Ramakrishnan', category: 'Computer Science', isbn: '978-0072465631', quantity: 3, available_quantity: 3 },
    { title: 'Python Programming', author: 'Guido van Rossum', category: 'Programming', isbn: '978-1449355739', quantity: 4, available_quantity: 4 },
    { title: 'Data Structures', author: 'Mark Allen Weiss', category: 'Computer Science', isbn: '978-0132576277', quantity: 6, available_quantity: 6 },
    { title: 'Web Development', author: 'Jon Duckett', category: 'Programming', isbn: '978-1118531648', quantity: 2, available_quantity: 2 },
    { title: 'Computer Networks', author: 'Andrew S. Tanenbaum', category: 'Networking', isbn: '978-0132126953', quantity: 4, available_quantity: 4 },
    { title: 'Operating Systems', author: 'Abraham Silberschatz', category: 'Computer Science', isbn: '978-1118063330', quantity: 5, available_quantity: 5 },
  ];

  for (const book of sampleBooks) {
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {},
      create: book,
    });
  }
  console.log('Sample books initialized');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
