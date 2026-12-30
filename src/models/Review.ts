import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IReview extends Document {
  userId?: Types.ObjectId;
  authorName: string;
  authorLocation?: string;
  productId?: Types.ObjectId;
  locationId?: Types.ObjectId;
  rating: number;
  title: string;
  comment: string;
  isApproved: boolean;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    authorName: { type: String, required: true, trim: true, maxlength: 80 },
    authorLocation: { type: String, trim: true, maxlength: 80 },
    productId: { type: Schema.Types.ObjectId, ref: "Product", index: true },
    locationId: { type: Schema.Types.ObjectId, ref: "Location" },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    comment: { type: String, required: true, trim: true, maxlength: 800 },
    isApproved: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>("Review", ReviewSchema);

export default Review;
