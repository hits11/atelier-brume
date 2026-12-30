import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Preparing"
  | "Ready for Pickup"
  | "Completed"
  | "Cancelled";

export interface IOrderItem {
  productId: Types.ObjectId;
  name: string;
  slug: string;
  image: string;
  unitPrice: number;
  quantity: number;
  size: string;
  temperature: "Hot" | "Iced";
  milk: string;
  extraShots: number;
  toppings: string[];
  notes?: string;
  itemTotal: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  userId?: Types.ObjectId;
  customerInfo: {
    fullName: string;
    email: string;
    phone: string;
  };
  orderType: "pickup";
  pickupLocationId: Types.ObjectId;
  pickupLocationName: string;
  pickupDate: string;
  pickupTime: string;
  items: IOrderItem[];
  subtotal: number;
  discountCode?: string;
  discountAmount: number;
  taxAmount: number;
  finalTotal: number;
  paymentMethod: "mock_card" | "mock_apple_pay" | "pay_at_counter";
  paymentStatus: "paid" | "pending" | "refunded";
  paymentReference: string;
  orderStatus: OrderStatus;
  loyaltyPointsEarned: number;
  loyaltyPointsAwarded: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    size: { type: String, required: true },
    temperature: { type: String, enum: ["Hot", "Iced"], default: "Hot" },
    milk: { type: String, default: "Whole Organic" },
    extraShots: { type: Number, default: 0, min: 0 },
    toppings: { type: [String], default: [] },
    notes: { type: String, maxlength: 200 },
    itemTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    customerInfo: {
      fullName: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    orderType: {
      type: String,
      enum: ["pickup"],
      default: "pickup",
    },
    pickupLocationId: {
      type: Schema.Types.ObjectId,
      ref: "Location",
      required: true,
    },
    pickupLocationName: {
      type: String,
      required: true,
    },
    pickupDate: { type: String, required: true },
    pickupTime: { type: String, required: true },
    items: {
      type: [OrderItemSchema],
      required: true,
      validate: [(v: IOrderItem[]) => v.length > 0, "Order must contain items"],
    },
    subtotal: { type: Number, required: true, min: 0 },
    discountCode: { type: String, uppercase: true, trim: true },
    discountAmount: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, required: true, min: 0 },
    finalTotal: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ["mock_card", "mock_apple_pay", "pay_at_counter"],
      default: "mock_card",
    },
    paymentStatus: {
      type: String,
      enum: ["paid", "pending", "refunded"],
      default: "paid",
    },
    paymentReference: { type: String, required: true },
    orderStatus: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Preparing",
        "Ready for Pickup",
        "Completed",
        "Cancelled",
      ],
      default: "Confirmed",
      index: true,
    },
    loyaltyPointsEarned: { type: Number, default: 0, min: 0 },
    loyaltyPointsAwarded: { type: Boolean, default: false },
    notes: { type: String, maxlength: 400 },
  },
  { timestamps: true }
);

const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;
