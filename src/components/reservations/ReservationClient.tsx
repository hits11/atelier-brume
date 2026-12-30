"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Calendar, Clock, Users, CheckCircle2 } from "lucide-react";
import { LocationDTO } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const resSchema = z.object({
  locationId: z.string().min(1, "Select a location"),
  date: z.string().min(1, "Select a date"),
  time: z.string().min(1, "Select a time slot"),
  guests: z.coerce.number().int().min(1).max(12),
  fullName: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(7, "Phone number is required"),
  specialRequests: z.string().max(400).optional(),
});

type ResForm = z.infer<typeof resSchema>;

interface SlotInfo {
  time: string;
  available: boolean;
  remainingSeats: number;
}

export function ReservationClient({
  locations,
  defaultLocationId,
}: {
  locations: LocationDTO[];
  defaultLocationId?: string;
}) {
  const { user } = useAuth();
  const tomorrowStr = new Date(Date.now() + 86400000)
    .toISOString()
    .split("T")[0];

  const [slots, setSlots] = useState<SlotInfo[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmed, setConfirmed] = useState<{
    reservationCode: string;
    locationName: string;
    date: string;
    time: string;
    guests: number;
  } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ResForm>({
    resolver: zodResolver(resSchema),
    defaultValues: {
      locationId: defaultLocationId || locations[0]?._id || "",
      date: tomorrowStr,
      time: "10:00 AM",
      guests: 2,
      fullName: "",
      email: "",
      phone: "",
      specialRequests: "",
    },
  });

  useEffect(() => {
    if (user) {
      setValue("fullName", user.name);
      setValue("email", user.email);
      if (user.phone) setValue("phone", user.phone);
    }
  }, [user, setValue]);

  const watchLocation = watch("locationId");
  const watchDate = watch("date");
  const watchTime = watch("time");

  useEffect(() => {
    if (!watchLocation || !watchDate) return;
    let active = true;
    setLoadingSlots(true);
    fetch(
      `/api/reservations?locationId=${encodeURIComponent(
        watchLocation
      )}&date=${encodeURIComponent(watchDate)}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.slots)) {
          setSlots(data.slots);
        }
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [watchLocation, watchDate]);

  async function onSubmit(values: ResForm) {
    setErrorMsg("");
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to complete reservation.");
        return;
      }
      setConfirmed(data.reservation);
    } catch {
      setErrorMsg("Connection error while confirming reservation.");
    }
  }

  if (confirmed) {
    return (
      <div className="max-w-2xl mx-auto px-5 sm:px-6 py-16 md:py-20">
        <div
          role="status"
          className="p-8 sm:p-10 border border-espresso/15 bg-cream-soft text-center space-y-5"
        >
          <CheckCircle2
            className="w-11 h-11 text-coffee mx-auto"
            strokeWidth={1.3}
            aria-hidden="true"
          />
          <p className="text-[11px] uppercase tracking-[0.26em] text-coffee font-medium">
            Table Reserved
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl text-espresso">
            We Look Forward to Hosting You
          </h2>
          <p className="text-sm text-espresso-ink/80">
            Confirmation Code:{" "}
            <strong className="font-mono text-espresso">
              {confirmed.reservationCode}
            </strong>
          </p>
          <div className="p-5 bg-cream border border-espresso/12 text-sm space-y-1.5">
            <p className="font-medium text-espresso">{confirmed.locationName}</p>
            <p className="text-coffee">
              {confirmed.date} at {confirmed.time} · {confirmed.guests}{" "}
              {confirmed.guests === 1 ? "Guest" : "Guests"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmed(null)}
            className="px-7 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-coffee transition-colors"
          >
            Make Another Reservation
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-4xl mx-auto px-5 sm:px-6 py-12 md:py-16 space-y-10"
    >
      {/* 01. Bar & Party */}
      <section className="pt-6 border-t border-espresso/20 space-y-6">
        <h2 className="font-editorial text-3xl text-espresso">
          01 · Salon, Date &amp; Party
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label
              htmlFor="res-location"
              className="text-[11px] uppercase tracking-[0.2em] text-coffee flex items-center gap-1.5 mb-2"
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Atelier Location</span>
            </label>
            <select
              id="res-location"
              {...register("locationId")}
              className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
            >
              {locations.map((loc) => (
                <option key={loc._id} value={loc._id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="res-date"
              className="text-[11px] uppercase tracking-[0.2em] text-coffee flex items-center gap-1.5 mb-2"
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Date</span>
            </label>
            <input
              id="res-date"
              type="date"
              min={new Date().toISOString().split("T")[0]}
              {...register("date")}
              className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
            />
          </div>

          <div>
            <label
              htmlFor="res-guests"
              className="text-[11px] uppercase tracking-[0.2em] text-coffee flex items-center gap-1.5 mb-2"
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Party Size</span>
            </label>
            <select
              id="res-guests"
              {...register("guests")}
              className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
            >
              {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((g) => (
                <option key={g} value={g}>
                  {g} {g === 1 ? "Guest" : "Guests"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Availability Time Slots */}
        <fieldset className="space-y-3">
          <legend className="text-[11px] uppercase tracking-[0.2em] text-coffee flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Available Seating Times{" "}
              {loadingSlots
                ? "(Checking availability...)"
                : "(Live demo capacity)"}
            </span>
          </legend>
          {loadingSlots ? (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 animate-pulse">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-14 bg-sand/70 border border-espresso/10" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {slots.map((slot) => {
                const selected = watchTime === slot.time;
                return (
                  <button
                    key={slot.time}
                    type="button"
                    aria-pressed={selected}
                    disabled={!slot.available}
                    onClick={() => setValue("time", slot.time)}
                    className={cn(
                      "py-3 px-3 border text-xs transition-colors",
                      !slot.available
                        ? "opacity-45 cursor-not-allowed bg-sand/60 border-espresso/10"
                        : selected
                        ? "bg-espresso text-cream border-espresso font-semibold"
                        : "bg-cream-soft border-espresso/20 hover:border-espresso"
                    )}
                  >
                    <span className="block">{slot.time}</span>
                    <span className="text-[10px] opacity-80 tabular-nums">
                      {slot.available ? `${slot.remainingSeats} seats` : "Full"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </fieldset>
      </section>

      {/* 02. Guest Contact */}
      <section className="pt-6 border-t border-espresso/20 space-y-6">
        <h2 className="font-editorial text-3xl text-espresso">
          02 · Guest Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="res-fullName"
              className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
            >
              Full Name
            </label>
            <input
              id="res-fullName"
              {...register("fullName")}
              placeholder="Your name"
              className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
            />
            {errors.fullName && (
              <p role="alert" className="text-xs text-red-800 mt-1">
                {errors.fullName.message}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="res-email"
              className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
            >
              Email
            </label>
            <input
              id="res-email"
              type="email"
              {...register("email")}
              placeholder="you@example.com"
              className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
            />
            {errors.email && (
              <p role="alert" className="text-xs text-red-800 mt-1">
                {errors.email.message}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="res-phone"
              className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
            >
              Phone
            </label>
            <input
              id="res-phone"
              type="tel"
              {...register("phone")}
              placeholder="+1 (212) 555-0199"
              className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
            />
            {errors.phone && (
              <p role="alert" className="text-xs text-red-800 mt-1">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="res-requests"
            className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
          >
            Special Requests / Tasting Notes (Optional)
          </label>
          <textarea
            id="res-requests"
            rows={3}
            {...register("specialRequests")}
            placeholder="Counter seating, filter flight, dietary notes..."
            className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 bg-red-50 border border-red-300 text-xs text-red-900"
          >
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto px-10 py-4 bg-espresso text-cream text-xs uppercase tracking-[0.22em] font-semibold hover:bg-coffee transition-colors disabled:opacity-50"
        >
          {isSubmitting ? "Confirming Table..." : "Confirm Table Reservation"}
        </button>
      </section>
    </form>
  );
}
