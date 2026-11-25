export const up = (pgm) => {
  const id = { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') };
  const createdAt = { type: 'timestamptz', notNull: true, default: pgm.func('CURRENT_TIMESTAMP') };

  pgm.createTable('users', {
    id,
    name: { type: 'varchar', notNull: true },
    email: { type: 'varchar', notNull: true },
    created_at: createdAt,
  });

  pgm.createTable('events', {
    id,
    organizer_id: { type: 'uuid', notNull: true, references: 'users' },
    name: { type: 'varchar', notNull: true },
    description: { type: 'varchar' },
    start_time: { type: 'timestamptz', notNull: true },
    end_time: { type: 'timestamptz', notNull: true },
    created_at: createdAt,
  });

  pgm.createTable('user_event', {
    id,
    event_id: { type: 'uuid', notNull: true, references: 'events' },
    user_id: { type: 'uuid', notNull: true, references: 'users' },
  }, {
    constraints: { unique: [['event_id', 'user_id']] },
  });

  pgm.createTable('conversations', {
    id,
    message: { type: 'text', notNull: true },
    role: { type: 'varchar', notNull: true },
  });
};

export const down = (pgm) => {
  pgm.dropTable('conversations');
  pgm.dropTable('user_event');
  pgm.dropTable('events');
  pgm.dropTable('users');
};
