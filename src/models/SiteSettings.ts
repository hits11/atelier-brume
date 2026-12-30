import mongoose, { Schema, Document, Model } from "mongoose";

export interface ILoyaltyRewardItem {
  id: string;
  name: string;
  description: string;
  pointsCost: number;
  discountCodePrefix: string;
  discountValue: number;
  discountType: "percentage" | "fixed";
}

export interface ISiteSettings extends Document {
  key: string;
  brandName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  announcementText: string;
  showAnnouncement: boolean;
  contactEmail: string;
  contactPhone: string;
  taxRate: number;
  loyaltyPointsPerDollar: number;
  loyaltyTiers: {
    ritualistMin: number;
    connoisseurMin: number;
    atelierReserveMin: number;
  };
  rewardsCatalog: ILoyaltyRewardItem[];
  socialLinks: {
    instagram: string;
    journal: string;
    pinterest: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: "default", unique: true },
    brandName: { type: String, default: "ATELIER BRUME" },
    tagline: { type: String, default: "MORE THAN COFFEE. IT'S A DAILY RITUAL." },
    heroHeadline: {
      type: String,
      default: "MORE THAN COFFEE.\nIT'S A DAILY RITUAL.",
    },
    heroSubheadline: {
      type: String,
      default:
        "Single-origin terroir, slow drum roasting, and architectural hospitality crafted for unhurried mornings.",
    },
    announcementText: {
      type: String,
      default: "Seasonal Harvest: Ethiopia Guji Hambela & Kyoto Slow-Drip Reserve now pouring.",
    },
    showAnnouncement: { type: Boolean, default: true },
    contactEmail: { type: String, default: "concierge@atelierbrume.local" },
    contactPhone: { type: String, default: "+1 (212) 555-0194" },
    taxRate: { type: Number, default: 0.08875, min: 0, max: 0.3 },
    loyaltyPointsPerDollar: { type: Number, default: 10, min: 1, max: 100 },
    loyaltyTiers: {
      ritualistMin: { type: Number, default: 0 },
      connoisseurMin: { type: Number, default: 500 },
      atelierReserveMin: { type: Number, default: 1500 },
    },
    rewardsCatalog: {
      type: [
        {
          id: { type: String, required: true },
          name: { type: String, required: true },
          description: { type: String, required: true },
          pointsCost: { type: Number, required: true },
          discountCodePrefix: { type: String, required: true },
          discountValue: { type: Number, required: true },
          discountType: {
            type: String,
            enum: ["percentage", "fixed"],
            default: "fixed",
          },
        },
      ],
      default: [
        {
          id: "reward-espresso",
          name: "Complimentary Signature Beverage",
          description: "$6.50 credit toward any signature espresso or matcha pour.",
          pointsCost: 250,
          discountCodePrefix: "BRUMECUP",
          discountValue: 6.5,
          discountType: "fixed",
        },
        {
          id: "reward-pastry",
          name: "Morning Pairing Privilege",
          description: "15% off your entire cafe pickup order including viennoiserie.",
          pointsCost: 450,
          discountCodePrefix: "BRUME15",
          discountValue: 15,
          discountType: "percentage",
        },
        {
          id: "reward-atelier",
          name: "Atelier Reserve Tasting Credit",
          description: "$18.00 credit for single-origin flights or seasonal reserve pours.",
          pointsCost: 850,
          discountCodePrefix: "RESERVE18",
          discountValue: 18,
          discountType: "fixed",
        },
      ],
    },
    socialLinks: {
      instagram: { type: String, default: "https://instagram.com" },
      journal: { type: String, default: "/journal" },
      pinterest: { type: String, default: "https://pinterest.com" },
    },
  },
  { timestamps: true }
);

const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);

export default SiteSettings;
