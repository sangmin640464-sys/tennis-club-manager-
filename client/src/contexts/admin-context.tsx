import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

interface AdminContextType {
  isAdmin: boolean;
  setIsAdmin: (value: boolean) => void;
  login: (password: string) => boolean;
  logout: () => void;
  changePassword: (currentPassword: string, newPassword: string) => boolean;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const DEFAULT_PASSWORD = "1111";
const ADMIN_KEY = "tennis_club_admin";
const PASSWORD_KEY = "tennis_club_admin_password";

const getStoredPassword = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem(PASSWORD_KEY) || DEFAULT_PASSWORD;
  }
  return DEFAULT_PASSWORD;
};

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem(ADMIN_KEY) === "true";
    }
    return false;
  });

  useEffect(() => {
    if (isAdmin) {
      sessionStorage.setItem(ADMIN_KEY, "true");
    } else {
      sessionStorage.removeItem(ADMIN_KEY);
    }
  }, [isAdmin]);

  const login = (password: string) => {
    const currentPassword = getStoredPassword();
    if (password === currentPassword) {
      setIsAdmin(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAdmin(false);
  };

  const changePassword = (currentPassword: string, newPassword: string) => {
    const storedPassword = getStoredPassword();
    if (currentPassword === storedPassword && newPassword.length >= 4) {
      localStorage.setItem(PASSWORD_KEY, newPassword);
      return true;
    }
    return false;
  };

  return (
    <AdminContext.Provider value={{ isAdmin, setIsAdmin, login, logout, changePassword }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
