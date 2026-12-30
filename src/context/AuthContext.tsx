"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
  phone?: string;
  loyaltyPoints: number;
  lifetimePoints?: number;
  loyaltyTier: string;
  savedAddresses?: Array<{
    _id?: string;
    label: string;
    street: string;
    city: string;
    postcode: string;
    country: string;
    isDefault: boolean;
  }>;
  favouriteProducts?: Array<{
    _id: string;
    name: string;
    slug: string;
    image: string;
    price: number;
    categoryName: string;
    shortDescription: string;
  }>;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  toggleFavourite: (productId: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  const toggleFavourite = useCallback(
    async (productId: string) => {
      const res = await fetch("/api/auth/favourites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      await refreshUser();
      return Boolean(data.isFavourite);
    },
    [refreshUser]
  );

  return (
    <AuthContext.Provider
      value={{ user, loading, refreshUser, logout, toggleFavourite }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
