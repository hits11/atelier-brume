"use client";

import React from "react";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </CartProvider>
    </AuthProvider>
  );
}
