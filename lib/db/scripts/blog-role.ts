// Grant or remove the site-wide blog role for a user.
// Usage: pnpm blog:role <email> <admin|author|none>
// The user must sign out and in again for the change to reach their session.
import { eq } from 'drizzle-orm';
import { db, client } from '../drizzle';
import { users } from '../schema';

async function main() {
  const [email, role] = process.argv.slice(2);
  if (!email || !['admin', 'author', 'none'].includes(role ?? '')) {
    console.error('Usage: pnpm blog:role <email> <admin|author|none>');
    process.exit(1);
  }
  const updated = await db
    .update(users)
    .set({ blogRole: role === 'none' ? null : role })
    .where(eq(users.email, email))
    .returning({ id: users.id });
  if (updated.length === 0) {
    console.error(`No user with email ${email}`);
    process.exit(1);
  }
  console.log(`Blog role for ${email} is now ${role}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => client.end());
