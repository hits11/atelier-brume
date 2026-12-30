import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
  phone: z.string().trim().max(30).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).optional(),
  savedAddresses: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(40),
        street: z.string().trim().min(2).max(160),
        city: z.string().trim().min(2).max(80),
        postcode: z.string().trim().min(2).max(20),
        country: z.string().trim().min(2).max(80).default("United States"),
        isDefault: z.boolean().default(false),
      })
    )
    .optional(),
});

export const checkoutSchema = z.object({
  customerInfo: z.object({
    fullName: z.string().trim().min(2, "Full name is required").max(100),
    email: z.string().trim().email("Valid email is required").toLowerCase(),
    phone: z.string().trim().min(7, "Phone number is required").max(30),
  }),
  pickupLocationId: z.string().min(1, "Please select a pickup location"),
  pickupDate: z.string().min(1, "Please select a pickup date"),
  pickupTime: z.string().min(1, "Please select a pickup time"),
  paymentMethod: z.enum(["mock_card", "mock_apple_pay", "pay_at_counter"]),
  discountCode: z.string().trim().optional(),
  notes: z.string().trim().max(400).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(30),
        size: z.string().min(1),
        temperature: z.enum(["Hot", "Iced"]).default("Hot"),
        milk: z.string().default("Whole Organic"),
        extraShots: z.number().int().min(0).max(5).default(0),
        toppings: z.array(z.string()).default([]),
        notes: z.string().max(200).optional(),
      })
    )
    .min(1, "Cart cannot be empty"),
});

export const reservationSchema = z.object({
  locationId: z.string().min(1, "Please select a location"),
  date: z.string().min(1, "Please select a date"),
  time: z.string().min(1, "Please select a time"),
  guests: z.coerce.number().int().min(1).max(12),
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Valid email required").toLowerCase(),
  phone: z.string().trim().min(7, "Phone number required").max(30),
  specialRequests: z.string().trim().max(400).optional(),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  name: z.string().trim().max(80).optional(),
  source: z.string().trim().max(40).optional(),
});

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Valid email required").toLowerCase(),
  subject: z.string().trim().min(3, "Subject is required").max(140),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

export const reviewSchema = z.object({
  authorName: z.string().trim().min(2).max(80),
  authorLocation: z.string().trim().max(80).optional(),
  productId: z.string().optional(),
  locationId: z.string().optional(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(120),
  comment: z.string().trim().min(8).max(800),
});
