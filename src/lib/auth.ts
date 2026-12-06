import type { Role, Session } from '../types';

// Demo accounts. There is no backend, so these live in the client; see the README's Limitations.
const USERS: { username: string; password: string; role: Role }[] = [
  { username: 'admin', password: 'admin123', role: 'admin' },
  { username: 'viewer', password: 'viewer123', role: 'viewer' },
];

export function authenticate(username: string, password: string): Session | null {
  const user = USERS.find((u) => u.username === username.trim() && u.password === password);
  return user ? { username: user.username, role: user.role } : null;
}
