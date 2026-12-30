import { NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import mongoose from "mongoose";

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({
      status: "ok",
      database: mongoose.connection.name,
      readyState: mongoose.connection.readyState,
    });
  } catch {
    return NextResponse.json(
      { status: "error", message: "Database unreachable" },
      { status: 503 }
    );
  }
}
