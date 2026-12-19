import { getDb } from '@/utils/database';
import { UserModel } from '@/models/user.model';
import { useDatabase } from './helpers';

useDatabase();

describe('UserModel.findByEmail', () => {
  it('matches the email regardless of letter case', () => {
    getDb()
      .prepare('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)')
      .run('lookup-user', 'Lookup', 'Mixed.Case@Example.com', 'hash', 'cashier');

    expect(UserModel.findByEmail('mixed.case@example.com')?.id).toBe('lookup-user');
    expect(UserModel.findByEmail('MIXED.CASE@EXAMPLE.COM')?.id).toBe('lookup-user');
  });
});
