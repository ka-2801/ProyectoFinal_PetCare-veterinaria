import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";

import { getSupabaseClient } from "@/lib/supabase";

interface AuthState {
  configured: boolean;
  configurationError: string | null;
  loading: boolean;
  session: Session | null;
  user: User | null;
  cerrarSesion: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [configured, setConfigured] = useState(false);
  const [configurationError, setConfigurationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setConfigured(false);
        setLoading(false);
        return;
      }

      setConfigured(true);
      const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
        setSession(nextSession);
        setLoading(false);
      });

      return () => data.subscription.unsubscribe();
    } catch (error) {
      setConfigurationError(error instanceof Error ? error.message : "Revisa la configuración de Supabase.");
      setConfigured(false);
      setLoading(false);
      return undefined;
    }
  }, []);

  async function cerrarSesion() {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error("Supabase no está configurado.");
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  return (
    <AuthContext.Provider value={{ configured, configurationError, loading, session, user: session?.user ?? null, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return auth;
}
