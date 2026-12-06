import { useState } from 'react';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import type { Session } from './types';
import { loadSession, saveSession } from './lib/storage';

function App() {
  const [session, setSession] = useState<Session | null>(loadSession);

  const handleLogin = (s: Session) => {
    saveSession(s);
    setSession(s);
  };

  const handleLogout = () => {
    saveSession(null);
    setSession(null);
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {session ? <Dashboard session={session} onLogout={handleLogout} /> : <Login onLogin={handleLogin} />}
    </div>
  );
}

export default App;
