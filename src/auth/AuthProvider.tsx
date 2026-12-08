import { type ReactNode, useEffect, useState } from "react";
import type { Profile, LoginResponse } from "../lib/types";
import { apiFetch, clearToken, getToken, setToken } from "../lib/api";
import { AuthContext } from "./context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const bool = getToken() !== null;
  const [loading, setLoading] = useState<boolean>(bool);
  async function login(email: string, password: string): Promise<Profile> {
    setProfile(null);
    clearToken();
    const response = await apiFetch<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    setToken(response.token);
    try {
      const me = await apiFetch<Profile>("/api/me");
      setProfile(me);
      return me;
    } catch (err) {
      clearToken();
      throw err;
    }
  }
  function logout() {
    clearToken();
    setProfile(null);
  }

  useEffect(() => {
    async function restore() {
      try {
        if (getToken() === null) {
          return;
        }
        const response = await apiFetch<Profile>("/api/me");
        setProfile(response);
      } catch {
        console.error("Token null or expired");
        clearToken();
      } finally {
        setLoading(false);
      }
    }
    restore();
  }, []);
  return (
    <AuthContext.Provider value={{ profile, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
