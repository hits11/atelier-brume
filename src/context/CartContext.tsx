"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import { CartItem, ProductDTO } from "@/types";

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  totalItems: number;
  subtotal: number;
  estimatedTax: number;
  estimatedTotal: number;
  discountCode: string;
  setDiscountCode: (code: string) => void;
  discountAmount: number;
  setDiscountAmount: (amount: number) => void;
  addToCart: (
    product: ProductDTO,
    options?: {
      size?: string;
      temperature?: "Hot" | "Iced";
      milk?: string;
      extraShots?: number;
      toppings?: string[];
      quantity?: number;
      notes?: string;
    }
  ) => void;
  removeFromCart: (cartKey: string) => void;
  updateQuantity: (cartKey: string, quantity: number) => void;
  updateItemCustomisation: (
    cartKey: string,
    patch: Partial<Pick<CartItem, "size" | "temperature" | "milk" | "extraShots">>
  ) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "atelier_brume_cart_v1";
const TAX_RATE = 0.08875;

const CartContext = createContext<CartContextValue | undefined>(undefined);

function computeCartKey(
  productId: string,
  size: string,
  temperature: string,
  milk: string,
  extraShots: number,
  toppings: string[]
) {
  return [
    productId,
    size,
    temperature,
    milk,
    extraShots,
    [...toppings].sort().join(","),
  ].join("|");
}

function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [discountCode, setDiscountCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore corrupted local cart
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const addToCart = useCallback(
    (
      product: ProductDTO,
      options?: {
        size?: string;
        temperature?: "Hot" | "Iced";
        milk?: string;
        extraShots?: number;
        toppings?: string[];
        quantity?: number;
        notes?: string;
      }
    ) => {
      const sizeName = options?.size || product.sizes[0]?.name || "Regular";
      const sizeObj =
        product.sizes.find((s) => s.name === sizeName) || product.sizes[0];
      const temperature =
        options?.temperature || product.temperatureOptions[0] || "Hot";
      const milkName =
        options?.milk || product.milkChoices[0]?.name || "Whole Organic";
      const milkObj = product.milkChoices.find((m) => m.name === milkName);
      const extraShots = options?.extraShots || 0;
      const toppings = options?.toppings || [];
      const quantity = Math.max(1, options?.quantity || 1);

      let toppingsDelta = 0;
      for (const tName of toppings) {
        const found = product.additionalToppings.find((t) => t.name === tName);
        if (found) toppingsDelta += found.priceDelta;
      }

      const unitPrice = roundMoney(
        product.price +
          (sizeObj?.priceDelta || 0) +
          (milkObj?.priceDelta || 0) +
          extraShots * (product.extraEspressoShotPrice || 0) +
          toppingsDelta
      );

      const cartKey = computeCartKey(
        product._id,
        sizeName,
        temperature,
        milkName,
        extraShots,
        toppings
      );

      setItems((prev) => {
        const existingIndex = prev.findIndex((i) => i.cartKey === cartKey);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            cartKey,
            productId: product._id,
            name: product.name,
            slug: product.slug,
            image: product.image,
            basePrice: product.price,
            unitPrice,
            quantity,
            size: sizeName,
            temperature,
            milk: milkName,
            extraShots,
            toppings,
            notes: options?.notes,
            availableSizes: product.sizes,
            availableMilks: product.milkChoices,
            availableTemperatures: product.temperatureOptions,
            extraEspressoShotPrice: product.extraEspressoShotPrice,
          },
        ];
      });
      setIsDrawerOpen(true);
    },
    []
  );

  const removeFromCart = useCallback((cartKey: string) => {
    setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }, []);

  const updateQuantity = useCallback((cartKey: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey ? { ...item, quantity: Math.min(30, quantity) } : item
      )
    );
  }, []);

  const updateItemCustomisation = useCallback(
    (
      cartKey: string,
      patch: Partial<Pick<CartItem, "size" | "temperature" | "milk" | "extraShots">>
    ) => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.cartKey !== cartKey) return item;
          const nextSize = patch.size ?? item.size;
          const nextTemp = patch.temperature ?? item.temperature;
          const nextMilk = patch.milk ?? item.milk;
          const nextShots = patch.extraShots ?? item.extraShots;

          const sizeDelta =
            item.availableSizes?.find((s) => s.name === nextSize)?.priceDelta || 0;
          const milkDelta =
            item.availableMilks?.find((m) => m.name === nextMilk)?.priceDelta || 0;
          const shotDelta = nextShots * (item.extraEspressoShotPrice ?? 1.5);

          const nextUnitPrice = roundMoney(
            item.basePrice + sizeDelta + milkDelta + shotDelta
          );

          return {
            ...item,
            size: nextSize,
            temperature: nextTemp,
            milk: nextMilk,
            extraShots: nextShots,
            unitPrice: nextUnitPrice,
            cartKey: computeCartKey(
              item.productId,
              nextSize,
              nextTemp,
              nextMilk,
              nextShots,
              item.toppings
            ),
          };
        })
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setDiscountCode("");
    setDiscountAmount(0);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      roundMoney(
        items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
      ),
    [items]
  );

  const estimatedTax = useMemo(() => {
    const taxable = Math.max(0, subtotal - discountAmount);
    return roundMoney(taxable * TAX_RATE);
  }, [subtotal, discountAmount]);

  const estimatedTotal = useMemo(
    () => roundMoney(Math.max(0, subtotal - discountAmount) + estimatedTax),
    [subtotal, discountAmount, estimatedTax]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        setIsDrawerOpen,
        totalItems,
        subtotal,
        estimatedTax,
        estimatedTotal,
        discountCode,
        setDiscountCode,
        discountAmount,
        setDiscountAmount,
        addToCart,
        removeFromCart,
        updateQuantity,
        updateItemCustomisation,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
