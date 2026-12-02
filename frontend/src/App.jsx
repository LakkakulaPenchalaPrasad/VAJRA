import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { LandingPage } from './components/LandingPage';
import { OwaspGuideView } from './components/OwaspGuideView';
import { AuthPage } from './components/AuthPage';
import { PersonalizedPanel } from './components/PersonalizedPanel';

export default function App() {
  // 'landing' | 'owasp' | 'auth' | 'panel'
  const [view, setView] = useState('landing');
  const [authMode, setAuthMode] = useState('login');
  const [user, setUser] = useState(null);
  const [pendingTargetUrl, setPendingTargetUrl] = useState('');

  // Restore Supabase session & listen for OAuth redirects (Google / GitHub)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        setView('panel');
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        setView('panel');
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleOpenAuth = (mode = 'login', targetUrl = '') => {
    setAuthMode(mode);
    if (targetUrl) setPendingTargetUrl(targetUrl);
    setView('auth');
  };

  const handleAuthSuccess = (authedUser) => {
    setUser(authedUser);
    setView('panel');
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setView('landing');
  };

  if (view === 'owasp') {
    return (
      <OwaspGuideView
        backLabel={user ? 'Back to My Panel' : 'Back to Scanner'}
        onBack={() => setView(user ? 'panel' : 'landing')}
      />
    );
  }

  if (view === 'auth') {
    return (
      <AuthPage
        initialMode={authMode}
        onBack={() => setView('landing')}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  if (view === 'panel' && user) {
    return (
      <PersonalizedPanel
        user={user}
        initialTargetUrl={pendingTargetUrl}
        onSignOut={handleSignOut}
        onOpenLanding={() => setView('landing')}
        onOpenOwasp={() => setView('owasp')}
      />
    );
  }

  return (
    <LandingPage
      user={user}
      onOpenAuth={handleOpenAuth}
      onOpenOwasp={() => setView('owasp')}
      onOpenPanel={(url) => {
        if (url) setPendingTargetUrl(url);
        setView('panel');
      }}
    />
  );
}
