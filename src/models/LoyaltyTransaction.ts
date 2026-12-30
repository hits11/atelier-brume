import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ILoyaltyTransaction extends Document {
  userId: Types.ObjectId;
  type: "earn" | "redeem" | "adjust";
  points: number;
  description: string;
  orderId?: Types.ObjectId;
  rewardName?: string;
  balanceAfter: number;
  createdAt: Date;
  updatedAt: Date;
}

const LoyaltyTransactionSchema = new Schema<ILoyaltyTransaction>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["earn", "redeem", "adjust"],
      required: true,
    },
    points: { type: Number, required: true },
    description: { type: String, required: true, maxlength: 240 },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
    rewardName: { type: String, trim: true },
    balanceAfter: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

const LoyaltyTransaction: Model<ILoyaltyTransaction> =
  mongoose.models.LoyaltyTransaction ||
  mongoose.model<ILoyaltyTransaction>(
    "LoyaltyTransaction",
    LoyaltyTransactionSchema
  );

export default LoyaltyTransaction;
