import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IProductSize {
  name: string;
  volume: string;
  priceDelta: number;
}

export interface IProductMilk {
  name: string;
  priceDelta: number;
}

export interface IProductTopping {
  name: string;
  priceDelta: number;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: string;
  gallery: string[];
  price: number;
  category: Types.ObjectId;
  categoryName: string;
  categorySlug: string;
  sizes: IProductSize[];
  temperatureOptions: ("Hot" | "Iced")[];
  milkChoices: IProductMilk[];
  extraEspressoShotPrice: number;
  maxExtraShots: number;
  additionalToppings: IProductTopping[];
  ingredients: string[];
  allergens: string[];
  tastingNotes: string[];
  origin?: string;
  roastLevel?: string;
  caffeineLevel?: "None" | "Low" | "Medium" | "High";
  calories?: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isSignature: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    shortDescription: {
      type: String,
      required: true,
      maxlength: 180,
    },
    description: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    image: {
      type: String,
      required: true,
      default: "/images/drink-espresso.jpg",
    },
    gallery: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    categoryName: {
      type: String,
      required: true,
      trim: true,
    },
    categorySlug: {
      type: String,
      required: true,
      lowercase: true,
      index: true,
    },
    sizes: {
      type: [
        {
          name: { type: String, required: true },
          volume: { type: String, required: true },
          priceDelta: { type: Number, default: 0 },
        },
      ],
      default: [
        { name: "Regular", volume: "8 oz", priceDelta: 0 },
        { name: "Atelier", volume: "12 oz", priceDelta: 1.0 },
      ],
    },
    temperatureOptions: {
      type: [String],
      enum: ["Hot", "Iced"],
      default: ["Hot", "Iced"],
    },
    milkChoices: {
      type: [
        {
          name: { type: String, required: true },
          priceDelta: { type: Number, default: 0 },
        },
      ],
      default: [
        { name: "Whole Organic", priceDelta: 0 },
        { name: "Barista Oat", priceDelta: 0.75 },
        { name: "Almond", priceDelta: 0.75 },
        { name: "Coconut", priceDelta: 0.75 },
      ],
    },
    extraEspressoShotPrice: {
      type: Number,
      default: 1.5,
      min: 0,
    },
    maxExtraShots: {
      type: Number,
      default: 3,
      min: 0,
    },
    additionalToppings: {
      type: [
        {
          name: { type: String, required: true },
          priceDelta: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    ingredients: {
      type: [String],
      default: [],
    },
    allergens: {
      type: [String],
      default: [],
    },
    tastingNotes: {
      type: [String],
      default: [],
    },
    origin: {
      type: String,
      trim: true,
    },
    roastLevel: {
      type: String,
      trim: true,
    },
    caffeineLevel: {
      type: String,
      enum: ["None", "Low", "Medium", "High"],
      default: "Medium",
    },
    calories: {
      type: Number,
      min: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isSignature: {
      type: Boolean,
      default: false,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

ProductSchema.index({ name: "text", shortDescription: "text", tastingNotes: "text" });

const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

export default Product;
