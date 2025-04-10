import React, { useState } from 'react';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleLogin = (success: boolean) => {
    setIsAuthenticated(success);
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {!isAuthenticated ? <Login onLogin={handleLogin} /> : <Dashboard />}
    </div>
  );
}

export default App;