import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IReservation extends Document {
  reservationCode: string;
  userId?: Types.ObjectId;
  locationId: Types.ObjectId;
  locationName: string;
  date: string;
  time: string;
  guests: number;
  fullName: string;
  email: string;
  phone: string;
  specialRequests?: string;
  status: "Confirmed" | "Seated" | "Completed" | "Cancelled";
  createdAt: Date;
  updatedAt: Date;
}

const ReservationSchema = new Schema<IReservation>(
  {
    reservationCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    locationId: {
      type: Schema.Types.ObjectId,
      ref: "Location",
      required: true,
      index: true,
    },
    locationName: { type: String, required: true },
    date: { type: String, required: true, index: true },
    time: { type: String, required: true },
    guests: { type: Number, required: true, min: 1, max: 12 },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    specialRequests: { type: String, maxlength: 400 },
    status: {
      type: String,
      enum: ["Confirmed", "Seated", "Completed", "Cancelled"],
      default: "Confirmed",
      index: true,
    },
  },
  { timestamps: true }
);

ReservationSchema.index({ locationId: 1, date: 1, time: 1 });

const Reservation: Model<IReservation> =
  mongoose.models.Reservation ||
  mongoose.model<IReservation>("Reservation", ReservationSchema);

export default Reservation;
