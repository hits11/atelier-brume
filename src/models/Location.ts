import mongoose, { Schema, Document, Model } from "mongoose";

export interface ILocation extends Document {
  name: string;
  slug: string;
  city: string;
  postcode: string;
  address: string;
  country: string;
  phone: string;
  email: string;
  image: string;
  description: string;
  openingHours: {
    weekdays: string;
    saturday: string;
    sunday: string;
  };
  services: string[];
  seatingCapacity: number;
  coordinates: {
    lat: number;
    lng: number;
  };
  directionsUrl: string;
  isDemo: boolean;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LocationSchema = new Schema<ILocation>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
    },
    city: { type: String, required: true, trim: true, index: true },
    postcode: { type: String, required: true, trim: true, index: true },
    address: { type: String, required: true, trim: true },
    country: { type: String, default: "United States (Demo)" },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    image: { type: String, default: "/images/location-flagship.jpg" },
    description: { type: String, required: true, maxlength: 1000 },
    openingHours: {
      weekdays: { type: String, default: "7:00 AM – 7:00 PM" },
      saturday: { type: String, default: "8:00 AM – 8:00 PM" },
      sunday: { type: String, default: "8:00 AM – 6:00 PM" },
    },
    services: {
      type: [String],
      default: ["Slow Bar", "In-House Bakery", "Table Reservations", "Mobile Pickup"],
    },
    seatingCapacity: { type: Number, default: 32, min: 4 },
    coordinates: {
      lat: { type: Number, default: 40.7128 },
      lng: { type: Number, default: -74.006 },
    },
    directionsUrl: { type: String, default: "#" },
    isDemo: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

const Location: Model<ILocation> =
  mongoose.models.Location ||
  mongoose.model<ILocation>("Location", LocationSchema);

export default Location;
