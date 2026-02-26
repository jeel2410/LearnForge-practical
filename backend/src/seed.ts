/**
 * Seed script — run with:
 *   npx ts-node -r tsconfig-paths/register src/seed.ts
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './users/user.entity';

const dataSource = new DataSource({
  type: 'sqlite',
  database: 'db.sqlite',
  entities: [User],
  synchronize: true,
});

async function seed() {
  await dataSource.initialize();

  const repo = dataSource.getRepository(User);

  const users: Partial<User>[] = [
    {
      email: 'instructor@example.com',
      passwordHash: await bcrypt.hash('password123', 12),
      name: 'Alice Instructor',
      role: 'instructor',
    },
    {
      email: 'student@example.com',
      passwordHash: await bcrypt.hash('password123', 12),
      name: 'Bob Student',
      role: 'student',
    },
  ];

  for (const userData of users) {
    const exists = await repo.findOne({ where: { email: userData.email } });
    if (!exists) {
      await repo.save(repo.create(userData));
      console.log(`Created user: ${userData.email}`);
    } else {
      console.log(`Skipped (exists): ${userData.email}`);
    }
  }

  await dataSource.destroy();
  console.log('Seed complete.');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
