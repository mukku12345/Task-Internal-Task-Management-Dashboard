/**
 * Optional convenience script to populate sample data.
 * Run with: npm run seed (after npm run migrate)
 */
const db = require('./connection');

async function seed() {
  const { rows: existing } = await db.query('SELECT COUNT(*) as count FROM users');
  if (parseInt(existing[0].count, 10) > 0) {
    console.log('Database already has data. Skipping seed.');
    process.exit(0);
  }

  const users = [
    ['Alice Nguyen', 'alice@example.com', 'admin'],
    ['Ben Carter', 'ben@example.com', 'manager'],
    ['Chloe Diaz', 'chloe@example.com', 'member'],
    ['David Kim', 'david@example.com', 'member'],
  ];
  const userIds = [];
  for (const [name, email, role] of users) {
    const { rows } = await db.query(
      'INSERT INTO users (name, email, role) VALUES ($1, $2, $3) RETURNING id',
      [name, email, role]
    );
    userIds.push(rows[0].id);
  }

  const tasks = [
    ['Set up Shopify storefront', 'Configure theme and initial product catalog', 'in_progress', 'high', userIds[2], '2026-08-20'],
    ['Fix checkout bug', 'Users report double charges on checkout', 'pending', 'urgent', userIds[3], '2026-08-15'],
    ['Write onboarding docs', 'Internal wiki page for new hires', 'completed', 'low', userIds[1], null],
    ['Design dashboard widgets', 'Charts for the admin dashboard', 'in_progress', 'medium', userIds[2], '2026-08-25'],
    ['Migrate database', 'Move staging DB to new instance', 'blocked', 'high', userIds[3], '2026-08-18'],
    ['Write Q3 report', 'Summarize quarterly metrics for leadership', 'pending', 'medium', userIds[0], '2026-08-30'],
  ];
  const taskIds = [];
  for (const [title, description, status, priority, assigned_to, due_date] of tasks) {
    const { rows } = await db.query(
      `INSERT INTO tasks (title, description, status, priority, assigned_to, due_date)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [title, description, status, priority, assigned_to, due_date]
    );
    taskIds.push(rows[0].id);
  }

  const comments = [
    [taskIds[0], userIds[1], 'Looking good so far, please add the payment gateway next.'],
    [taskIds[1], userIds[0], 'This is high priority, please escalate.'],
    [taskIds[4], userIds[1], 'Blocked on infra team approval.'],
  ];
  for (const [task_id, user_id, comment] of comments) {
    await db.query('INSERT INTO comments (task_id, user_id, comment) VALUES ($1, $2, $3)', [task_id, user_id, comment]);
  }

  console.log('Seed data inserted successfully.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
