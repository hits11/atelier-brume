import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ISavedAddress {
  _id?: Types.ObjectId;
  label: string;
  street: string;
  city: string;
  postcode: string;
  country: string;
  isDefault: boolean;
}

export type LoyaltyTier = "Ritualist" | "Connoisseur" | "Atelier Reserve";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: "customer" | "admin";
  phone?: string;
  savedAddresses: ISavedAddress[];
  favouriteProducts: Types.ObjectId[];
  loyaltyPoints: number;
  lifetimePoints: number;
  loyaltyTier: LoyaltyTier;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SavedAddressSchema = new Schema<ISavedAddress>(
  {
    label: { type: String, required: true, trim: true, maxlength: 40 },
    street: { type: String, required: true, trim: true, maxlength: 160 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    postcode: { type: String, required: true, trim: true, maxlength: 20 },
    country: { type: String, default: "United States", trim: true, maxlength: 80 },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
      index: true,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
    },
    savedAddresses: {
      type: [SavedAddressSchema],
      default: [],
    },
    favouriteProducts: [
      {
        type: Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
    loyaltyPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
    lifetimePoints: {
      type: Number,
      default: 0,
      min: 0,
    },
    loyaltyTier: {
      type: String,
      enum: ["Ritualist", "Connoisseur", "Atelier Reserve"],
      default: "Ritualist",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
