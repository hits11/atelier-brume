"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, CheckCircle2 } from "lucide-react";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";

export default function ContactPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Please verify your details.");
        return;
      }
      setStatus("sent");
      setFeedback(data.message);
      setFullName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback("Connection issue. Please try again.");
    }
  }

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Concierge & Inquiries"
        title="Contact Us"
        subtitle="Reach our hospitality desk for tasting requests, order questions, or general inquiries."
      />

      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <div className="pt-6 border-t border-espresso/20 space-y-5">
            <h2 className="font-editorial text-3xl text-espresso">
              Atelier Desk
            </h2>
            <p className="text-sm text-espresso-ink/80 leading-relaxed">
              Our hospitality desk responds Monday through Saturday between 8:00
              AM and 6:00 PM EST.
            </p>
            <div className="space-y-3 text-sm pt-2">
              <p className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-coffee shrink-0" aria-hidden="true" />
                <span>concierge@atelierbrume.local</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-coffee shrink-0" aria-hidden="true" />
                <span>+1 (212) 555-0194</span>
              </p>
              <p className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-coffee mt-0.5 shrink-0" aria-hidden="true" />
                <span>142 Mercer Street, SoHo, New York (Demo Flagship)</span>
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {status === "sent" ? (
            <div
              role="status"
              className="p-8 sm:p-10 border border-espresso/15 bg-cream-soft text-center space-y-4"
            >
              <CheckCircle2
                className="w-10 h-10 text-coffee mx-auto"
                aria-hidden="true"
              />
              <h2 className="font-editorial text-3xl text-espresso">
                Message Received
              </h2>
              <p className="text-sm text-espresso-ink/80">{feedback}</p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="pt-6 border-t border-espresso/20 space-y-5"
            >
              <h2 className="font-editorial text-3xl text-espresso">
                Send a Note
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="contact-subject"
                  className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Tasting inquiry, order question..."
                  className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-message"
                  className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={10}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
                />
              </div>
              {status === "error" && (
                <p
                  role="alert"
                  className="text-xs p-3 border border-red-300 bg-red-50 text-red-900"
                >
                  {feedback}
                </p>
              )}
              <button
                type="submit"
                disabled={status === "loading"}
                className="px-8 py-4 bg-espresso text-cream text-xs uppercase tracking-[0.22em] font-semibold hover:bg-coffee transition-colors disabled:opacity-50"
              >
                {status === "loading" ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
