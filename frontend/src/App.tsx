import { useEffect, useState } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from './api';
import { AuthView } from './components/AuthView';
import { DashboardShell } from './components/DashboardShell';
import { LandingPage } from './components/LandingPage';
import { CurrencyProvider } from './currency';
import { User } from './types';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'landing' | 'auth' | 'dashboard'>('landing');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setCheckingSession(false);
      return;
    }
    apiRequest<{ user: User }>('/api/auth/me')
      .then((res) => {
        setUser(res.user);
        setView('dashboard');
      })
      .catch(() => {
        setStoredToken(null);
      })
      .finally(() => setCheckingSession(false));
  }, []);

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#070B1A] flex items-center justify-center text-slate-400 text-sm">
        Initializing OPERIX Command Center...
      </div>
    );
  }

  if (view === 'dashboard' && user) {
    return (
      <CurrencyProvider>
        <DashboardShell
          user={user}
          onUserUpdated={setUser}
          onLogout={() => {
            setStoredToken(null);
            setUser(null);
            setView('landing');
          }}
        />
      </CurrencyProvider>
    );
  }

  if (view === 'auth') {
    return (
      <AuthView
        initialMode={authMode}
        onSuccess={(u) => {
          setUser(u);
          setView('dashboard');
        }}
        onBackToLanding={() => setView('landing')}
      />
    );
  }

  return (
    <LandingPage
      onNavigateAuth={(mode) => {
        setAuthMode(mode);
        setView('auth');
      }}
    />
  );
}

export default App;
