/**
 * Change an admin's password.
 *
 *   cd server
 *   npm run set-admin-password
 *
 * Asks for the admin email and the new password (typed twice, hidden). The
 * password is only ever typed here: it is never stored in code, env files or logs.
 * Uses DATABASE_URL from the project's .env.
 */
import path from 'path';
import readline from 'readline';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function ask(question: string, hidden = false): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  if (hidden) {
    // Echo nothing while the password is typed.
    (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => {
      if (s.startsWith(question)) process.stdout.write(question);
    };
  }
  return new Promise((resolve, reject) => {
    let answered = false;
    rl.on('close', () => {
      if (!answered) reject(new Error('the terminal closed the input before an answer was typed.'));
    });
    rl.question(question, (answer) => {
      answered = true;
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer);
    });
  });
}

function problems(pw: string): string[] {
  const out: string[] = [];
  if (pw.length < 12) out.push('at least 12 characters');
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw)) out.push('upper- and lower-case letters');
  if (!/[0-9]/.test(pw)) out.push('a number');
  if (!/[^A-Za-z0-9]/.test(pw)) out.push('a symbol');
  if (/admin|password|tiss|incube|123/i.test(pw)) out.push('no obvious words like "admin", "password", "tiss" or "123"');
  return out;
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set in .env');
  const prisma = new PrismaClient();
  try {
    const admins = await prisma.admin.findMany({ select: { email: true, role: true }, orderBy: { createdAt: 'asc' } });
    if (admins.length === 0) throw new Error('No admin accounts found in this database.');
    console.log('\nAdmin accounts:');
    admins.forEach((a) => console.log(`  - ${a.email} (${a.role})`));

    const email = (await ask('\nEmail of the admin to update: ')).trim().toLowerCase();
    const admin = await prisma.admin.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } });
    if (!admin) throw new Error(`No admin with email ${email}.`);

    const pw = await ask('New password (hidden): ', true);
    const missing = problems(pw);
    if (missing.length) throw new Error(`Password needs: ${missing.join(', ')}.`);
    if ((await ask('Type it again (hidden): ', true)) !== pw) throw new Error('The two passwords do not match.');

    await prisma.admin.update({ where: { id: admin.id }, data: { password: await bcrypt.hash(pw, 12) } });
    await prisma.activityLog.create({
      data: { adminId: admin.id, action: 'PASSWORD_CHANGE', entityType: 'admin', entityId: admin.id },
    });
    console.log(`\nPassword updated for ${admin.email}. Use it next time you sign in.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(`\nNot changed: ${(e as Error).message}`);
  process.exit(1);
});
