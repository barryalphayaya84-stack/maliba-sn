import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { User, Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  role: string | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  role: null,
  loading: true,
  signOut: async () => {},
  refreshSession: async () => {}
});

const extractRole = (usr: User | null): string => {
  // SEC-H1: app_metadata EN PREMIER — non modifiable par le client (user_metadata est auto-modifiable)
  return usr?.app_metadata?.role || usr?.user_metadata?.role || 'client';
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const timeoutRef = useRef<number | null>(null);

  const refreshSession = async () => {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) { setUser(null); setSession(null); setRole(null); return; }
      const s = data.session;
      setSession(s);
      const usr = s?.user ?? null;
      setUser(usr);
      
      if (usr) {
          // Robust Role Fetching from Profiles table
          const { data: profile } = await supabase
              .from('profiles')
              .select('role')
              .eq('id', usr.id)
              .maybeSingle();
          setRole(profile?.role || extractRole(usr));
      } else {
          setRole(null);
      }
    } catch (e) {
      console.error('[Auth] refreshSession error:', e);
      setUser(null); setSession(null); setRole(null);
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } finally {
      setUser(null); setSession(null); setRole(null);
    }
  };

  useEffect(() => {
    // Timeout de sécurité : débloquer après 8s max
    timeoutRef.current = window.setTimeout(() => {
      setLoading(false);
    }, 8000);

    // Écoute des changements d'état auth (gère aussi l'INITIAL_SESSION)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, s) => {
      console.log(`[Auth] Event: ${event}`);
      setSession(s);
      const usr = s?.user ?? null;
      setUser(usr);

      if (usr) {
          try {
            const { data: profile } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', usr.id)
                .maybeSingle();
            setRole(profile?.role || extractRole(usr));
          } catch (err) {
            console.error('[Auth] Profile fetch error:', err);
            setRole(extractRole(usr));
          }
      } else {
          setRole(null);
      }

      setLoading(false);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    });

    return () => {
      subscription.unsubscribe();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, role, loading, signOut, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
