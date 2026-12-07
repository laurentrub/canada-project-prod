import type { Session } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getSupabase } from "@/lib/supabase";

type AuthState = {
  session: Session | null;
  /** true tant que la session n'a pas été lue (premier rendu, SSR). */
  loading: boolean;
  /** Membre de l'équipe Expat Boost (accès à /admin). */
  isAdmin: boolean;
};

const AuthContext = createContext<AuthState>({ session: null, loading: true, isAdmin: false });

/** La session vit dans le navigateur : au rendu serveur, l'utilisateur est considéré comme « en chargement ». */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ session: null, loading: true, isAdmin: false });

  useEffect(() => {
    const supabase = getSupabase();
    let cancelled = false;

    const apply = async (session: Session | null) => {
      let isAdmin = false;
      if (session) {
        const { data } = await supabase.rpc("is_team_member");
        isAdmin = data === true;
      }
      if (!cancelled) setState({ session, loading: false, isAdmin });
    };

    supabase.auth.getSession().then(({ data }) => apply(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // Ne pas appeler Supabase de façon synchrone dans ce callback (recommandation supabase-js).
      setTimeout(() => apply(session), 0);
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

/** Chemins de redirection autorisés après connexion : uniquement internes au site. */
export function safeRedirect(path: string | undefined): string | undefined {
  return path && path.startsWith("/") && !path.startsWith("//") ? path : undefined;
}
