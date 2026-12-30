import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IInventory extends Document {
  product: Types.ObjectId;
  sku: string;
  stockQuantity: number;
  lowStockThreshold: number;
  unit: string;
  supplier: string;
  lastRestockedAt?: Date;
  status: "in_stock" | "low_stock" | "out_of_stock";
  createdAt: Date;
  updatedAt: Date;
}

const InventorySchema = new Schema<IInventory>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      unique: true,
      index: true,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    stockQuantity: {
      type: Number,
      required: true,
      min: 0,
      default: 100,
    },
    lowStockThreshold: {
      type: Number,
      default: 15,
      min: 0,
    },
    unit: {
      type: String,
      default: "servings",
      trim: true,
    },
    supplier: {
      type: String,
      default: "Atelier Brume Central Roastery",
      trim: true,
    },
    lastRestockedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["in_stock", "low_stock", "out_of_stock"],
      default: "in_stock",
      index: true,
    },
  },
  { timestamps: true }
);

InventorySchema.pre("save", function (next) {
  if (this.stockQuantity <= 0) {
    this.status = "out_of_stock";
  } else if (this.stockQuantity <= this.lowStockThreshold) {
    this.status = "low_stock";
  } else {
    this.status = "in_stock";
  }
  next();
});

const Inventory: Model<IInventory> =
  mongoose.models.Inventory ||
  mongoose.model<IInventory>("Inventory", InventorySchema);

export default Inventory;
