import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { LandingPage } from './components/LandingPage';
import { OwaspGuideView } from './components/OwaspGuideView';
import { AuthPage } from './components/AuthPage';
import { PersonalizedPanel } from './components/PersonalizedPanel';
import { LegalPage } from './components/LegalPage';
import { WorkspaceSkeleton } from './components/SkeletonLoaders';

export default function App() {
  // 'landing' | 'owasp' | 'auth' | 'panel' | 'legal'
  const [view, setView] = useState('landing');
  const [previousView, setPreviousView] = useState('landing');
  const [legalDoc, setLegalDoc] = useState('privacy');
  const [authMode, setAuthMode] = useState('login');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(isSupabaseConfigured && supabase));
  const [pendingTargetUrl, setPendingTargetUrl] = useState('');

  // Block right-click Inspect & common DevTools shortcuts
  useEffect(() => {
    const handleContextMenu = (e) => {
      e.preventDefault();
    };
    const handleKeyDown = (e) => {
      const key = e.key?.toLowerCase();
      if (
        e.key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(key)) ||
        ((e.ctrlKey || e.metaKey) && key === 'u')
      ) {
        e.preventDefault();
      }
    };
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Prevent URL manipulation / forged query or path parameters
  useEffect(() => {
    const hasOAuthCallback =
      window.location.hash.includes('access_token') ||
      window.location.hash.includes('type=recovery') ||
      window.location.search.includes('code=');

    if (!hasOAuthCallback && (window.location.pathname !== '/' || window.location.search)) {
      window.history.replaceState(null, '', '/');
    }
  }, [view]);

  // Restore Supabase session & listen for OAuth / password recovery callbacks
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        setView('panel');
      }
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('reset');
        setView('auth');
        setAuthLoading(false);
        return;
      }
      if (session?.user) {
        setUser(session.user);
        setView('panel');
        if (window.location.hash || window.location.search) {
          window.history.replaceState(null, '', '/');
        }
      } else {
        setUser(null);
      }
      setAuthLoading(false);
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

  const handleOpenLegal = (doc = 'privacy') => {
    setPreviousView(view);
    setLegalDoc(doc);
    setView('legal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (authLoading) {
    return <WorkspaceSkeleton />;
  }

  if (view === 'legal') {
    return (
      <LegalPage
        activeDoc={legalDoc}
        onSwitchDoc={(doc) => setLegalDoc(doc)}
        backLabel={previousView === 'auth' ? 'Back to Sign Up' : user ? 'Back to My Panel' : 'Back to Home'}
        onBack={() => setView(previousView === 'auth' ? 'auth' : user ? 'panel' : 'landing')}
      />
    );
  }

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
        onOpenLegal={handleOpenLegal}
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
      onOpenLegal={handleOpenLegal}
      onOpenPanel={(url) => {
        if (url) setPendingTargetUrl(url);
        setView('panel');
      }}
    />
  );
}
