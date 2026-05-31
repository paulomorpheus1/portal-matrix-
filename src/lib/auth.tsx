import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

type Role = "admin" | "client";

interface User {
  email: string;
  role: Role;
  clientSlug?: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>(null!);

const CLIENTS: Record<string, { name: string; password: string; slug: string }> = {
  "gabriela@unnaestetica.com.br": { name: "Gabriela Pedrosa", password: "unna123", slug: "unna" },
  "karlos@email.com": { name: "Karlos Edwards", password: "karlos123", slug: "karlos" },
};

const ADMIN = { email: "paulormorpheus21@gmail.com", password: "42@camuPC483783", name: "Morpheus" };

// Legacy admin access (fallback)
const LEGACY_ADMIN = { email: "admin@portalmatrix.com", password: "admin123", name: "Admin" };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("portal_user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    if ((email === ADMIN.email && password === ADMIN.password) || (email === LEGACY_ADMIN.email && password === LEGACY_ADMIN.password)) {
      const name = email === ADMIN.email ? ADMIN.name : LEGACY_ADMIN.name;
      const u: User = { email, role: "admin", name };
      setUser(u);
      localStorage.setItem("portal_user", JSON.stringify(u));
      return true;
    }
    const client = CLIENTS[email.toLowerCase()];
    if (client && password === client.password) {
      const u: User = { email: email.toLowerCase(), role: "client", clientSlug: client.slug, name: client.name };
      setUser(u);
      localStorage.setItem("portal_user", JSON.stringify(u));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("portal_user");
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
