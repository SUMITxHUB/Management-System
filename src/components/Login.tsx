import { useState, type FormEvent } from 'react';
import { Shield, LogIn } from 'lucide-react';
import type { Session } from '../types';
import { authenticate } from '../lib/auth';
import { inputClass } from './ui';

interface LoginProps {
  onLogin: (session: Session) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const session = authenticate(username, password);
    if (session) onLogin(session);
    else setError('Invalid username or password');
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-gray-800 rounded-lg shadow-lg p-8">
        <div className="flex justify-center mb-6">
          <Shield className="h-12 w-12 text-green-500" />
        </div>
        <h1 className="text-2xl font-bold text-center text-white mb-1">Acclimatization Management</h1>
        <p className="text-center text-gray-400 text-sm mb-8">High-altitude personnel monitoring</p>
        <form onSubmit={handleLogin} className="space-y-5">
          <label className="block">
            <span className="text-white block mb-2">Username</span>
            <input
              autoFocus
              autoComplete="username"
              className={inputClass}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
            />
          </label>
          <label className="block">
            <span className="text-white block mb-2">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              className={inputClass}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
            />
          </label>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 flex items-center justify-center gap-2"
          >
            <LogIn className="h-5 w-5" />
            Login
          </button>
        </form>
        <div className="mt-6 text-xs text-gray-500 border-t border-gray-700 pt-4 space-y-1">
          <p>Demo accounts:</p>
          <p>
            <span className="text-gray-300">admin / admin123</span> (full access)
          </p>
          <p>
            <span className="text-gray-300">viewer / viewer123</span> (read-only)
          </p>
        </div>
      </div>
    </div>
  );
}
