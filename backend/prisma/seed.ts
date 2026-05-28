import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin1234', 10);
  const userPassword = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: '管理者',
      email: 'admin@example.com',
      password: adminPassword,
      role: Role.ADMIN,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      name: '山田太郎',
      email: 'user@example.com',
      password: userPassword,
    },
  });

  const thread = await prisma.thread.create({
    data: {
      title: 'Vue 3について語ろう',
      authorId: user.id,
      posts: {
        create: [
          { body: 'Composition API が便利ですね！', authorId: user.id },
          { body: '私も最近使い始めました。', authorId: admin.id },
        ],
      },
    },
  });

  console.log(`Seeded: admin(${admin.email}), user(${user.email}), thread(${thread.title})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
