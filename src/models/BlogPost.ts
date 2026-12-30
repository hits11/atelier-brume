import mongoose, { Schema, Document, Model } from "mongoose";

export type BlogCategory =
  | "Coffee Culture"
  | "Brewing Guides"
  | "Coffee Origins"
  | "Lifestyle"
  | "Behind the Scenes"
  | "Brand Stories";

export interface IBlogPost extends Document {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  authorName: string;
  authorRole: string;
  category: BlogCategory;
  readTimeMinutes: number;
  seoTitle?: string;
  seoDescription?: string;
  isPublished: boolean;
  isFeatured: boolean;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BlogPostSchema = new Schema<IBlogPost>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    excerpt: { type: String, required: true, maxlength: 320 },
    content: { type: String, required: true },
    featuredImage: { type: String, default: "/images/brand-atelier.jpg" },
    authorName: { type: String, required: true, trim: true },
    authorRole: { type: String, default: "Editorial Director", trim: true },
    category: {
      type: String,
      enum: [
        "Coffee Culture",
        "Brewing Guides",
        "Coffee Origins",
        "Lifestyle",
        "Behind the Scenes",
        "Brand Stories",
      ],
      required: true,
      index: true,
    },
    readTimeMinutes: { type: Number, default: 5, min: 1 },
    seoTitle: { type: String, maxlength: 120 },
    seoDescription: { type: String, maxlength: 220 },
    isPublished: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    publishedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

const BlogPost: Model<IBlogPost> =
  mongoose.models.BlogPost ||
  mongoose.model<IBlogPost>("BlogPost", BlogPostSchema);

export default BlogPost;
