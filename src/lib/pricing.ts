import Product, { IProduct } from "@/models/Product";
import Coupon from "@/models/Coupon";
import SiteSettings from "@/models/SiteSettings";
import { LoyaltyTier } from "@/models/User";

export interface CartCalculationInputItem {
  productId: string;
  quantity: number;
  size: string;
  temperature: "Hot" | "Iced";
  milk: string;
  extraShots: number;
  toppings: string[];
  notes?: string;
}

export interface ServerPricedItem {
  product: IProduct;
  quantity: number;
  size: string;
  temperature: "Hot" | "Iced";
  milk: string;
  extraShots: number;
  toppings: string[];
  notes?: string;
  unitPrice: number;
  itemTotal: number;
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function computeLoyaltyTier(
  lifetimePoints: number,
  tiers?: { ritualistMin: number; connoisseurMin: number; atelierReserveMin: number }
): LoyaltyTier {
  const connoisseurMin = tiers?.connoisseurMin ?? 500;
  const reserveMin = tiers?.atelierReserveMin ?? 1500;
  if (lifetimePoints >= reserveMin) return "Atelier Reserve";
  if (lifetimePoints >= connoisseurMin) return "Connoisseur";
  return "Ritualist";
}

export async function calculateOrderTotalsOnServer(
  items: CartCalculationInputItem[],
  discountCode?: string
) {
  const productIds = items.map((i) => i.productId);
  const products = await Product.find({
    _id: { $in: productIds },
    isAvailable: true,
  });

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const pricedItems: ServerPricedItem[] = [];
  let subtotal = 0;

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error(`PRODUCT_UNAVAILABLE:${item.productId}`);
    }

    const sizeObj =
      product.sizes.find((s) => s.name === item.size) || product.sizes[0];
    const sizeDelta = sizeObj ? sizeObj.priceDelta : 0;

    const milkObj = product.milkChoices.find((m) => m.name === item.milk);
    const milkDelta = milkObj ? milkObj.priceDelta : 0;

    const clampedShots = Math.max(
      0,
      Math.min(item.extraShots || 0, product.maxExtraShots ?? 3)
    );
    const shotsDelta = clampedShots * (product.extraEspressoShotPrice || 0);

    let toppingsDelta = 0;
    const validatedToppings: string[] = [];
    for (const tName of item.toppings || []) {
      const foundTopping = product.additionalToppings.find(
        (t) => t.name === tName
      );
      if (foundTopping) {
        toppingsDelta += foundTopping.priceDelta;
        validatedToppings.push(foundTopping.name);
      }
    }

    const unitPrice = roundCurrency(
      product.price + sizeDelta + milkDelta + shotsDelta + toppingsDelta
    );
    const itemTotal = roundCurrency(unitPrice * item.quantity);
    subtotal = roundCurrency(subtotal + itemTotal);

    pricedItems.push({
      product,
      quantity: item.quantity,
      size: sizeObj ? sizeObj.name : item.size,
      temperature: product.temperatureOptions.includes(item.temperature)
        ? item.temperature
        : product.temperatureOptions[0] || "Hot",
      milk: milkObj ? milkObj.name : product.milkChoices[0]?.name || "Standard",
      extraShots: clampedShots,
      toppings: validatedToppings,
      notes: item.notes,
      unitPrice,
      itemTotal,
    });
  }

  let discountAmount = 0;
  let appliedCouponCode: string | undefined;

  if (discountCode && discountCode.trim().length > 0) {
    const normalizedCode = discountCode.trim().toUpperCase();
    const coupon = await Coupon.findOne({
      code: normalizedCode,
      isActive: true,
    });
    if (!coupon) {
      throw new Error("INVALID_COUPON:Coupon code not found or inactive.");
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      throw new Error("INVALID_COUPON:This coupon has expired.");
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      throw new Error("INVALID_COUPON:This coupon has reached its usage limit.");
    }
    if (subtotal < coupon.minOrderAmount) {
      throw new Error(
        `INVALID_COUPON:Minimum order of $${coupon.minOrderAmount.toFixed(2)} required.`
      );
    }

    if (coupon.discountType === "percentage") {
      discountAmount = roundCurrency((subtotal * coupon.discountValue) / 100);
      if (
        coupon.maxDiscountAmount &&
        discountAmount > coupon.maxDiscountAmount
      ) {
        discountAmount = coupon.maxDiscountAmount;
      }
    } else {
      discountAmount = roundCurrency(Math.min(coupon.discountValue, subtotal));
    }
    appliedCouponCode = coupon.code;
  }

  const settings = await SiteSettings.findOne({ key: "default" });
  const taxRate = settings?.taxRate ?? 0.08875;
  const taxableAmount = Math.max(0, roundCurrency(subtotal - discountAmount));
  const taxAmount = roundCurrency(taxableAmount * taxRate);
  const finalTotal = roundCurrency(taxableAmount + taxAmount);

  return {
    pricedItems,
    subtotal,
    discountAmount,
    appliedCouponCode,
    taxRate,
    taxAmount,
    finalTotal,
    pointsPerDollar: settings?.loyaltyPointsPerDollar ?? 10,
    loyaltyTiers: settings?.loyaltyTiers,
  };
}
