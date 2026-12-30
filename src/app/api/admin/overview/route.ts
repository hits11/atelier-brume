import { NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import Order from "@/models/Order";
import User from "@/models/User";
import Product from "@/models/Product";
import Reservation from "@/models/Reservation";
import Inventory from "@/models/Inventory";
import NewsletterSubscriber from "@/models/NewsletterSubscriber";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const [
      orders,
      totalCustomers,
      activeProducts,
      pendingOrders,
      lowStockCount,
      upcomingReservations,
      subscribersCount,
    ] = await Promise.all([
      Order.find().sort({ createdAt: -1 }).lean(),
      User.countDocuments({ role: "customer" }),
      Product.countDocuments({ isAvailable: true }),
      Order.countDocuments({
        orderStatus: { $in: ["Pending", "Confirmed", "Preparing"] },
      }),
      Inventory.countDocuments({
        status: { $in: ["low_stock", "out_of_stock"] },
      }),
      Reservation.countDocuments({ status: "Confirmed" }),
      NewsletterSubscriber.countDocuments({ status: "subscribed" }),
    ]);

    const nonCancelledOrders = orders.filter(
      (o) => o.orderStatus !== "Cancelled"
    );
    const totalRevenue = nonCancelledOrders.reduce(
      (sum, o) => sum + o.finalTotal,
      0
    );

    // Revenue by day (last 7 days)
    const dailyMap = new Map<string, { revenue: number; orders: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, { revenue: 0, orders: 0 });
    }

    for (const o of nonCancelledOrders) {
      const key = new Date(o.createdAt).toISOString().slice(0, 10);
      if (dailyMap.has(key)) {
        const entry = dailyMap.get(key)!;
        entry.revenue = Math.round((entry.revenue + o.finalTotal) * 100) / 100;
        entry.orders += 1;
      }
    }

    const revenueSeries = Array.from(dailyMap.entries()).map(([date, val]) => ({
      date,
      label: new Date(date + "T12:00:00").toLocaleDateString("en-US", {
        weekday: "short",
      }),
      revenue: val.revenue,
      orders: val.orders,
    }));

    // Top selling products
    const productSales = new Map<string, { name: string; count: number; revenue: number }>();
    for (const o of nonCancelledOrders) {
      for (const item of o.items) {
        const prev = productSales.get(item.name) || {
          name: item.name,
          count: 0,
          revenue: 0,
        };
        prev.count += item.quantity;
        prev.revenue = Math.round((prev.revenue + item.itemTotal) * 100) / 100;
        productSales.set(item.name, prev);
      }
    }

    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return NextResponse.json({
      metrics: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalOrders: orders.length,
        totalCustomers,
        activeProducts,
        pendingOrders,
        lowStockCount,
        upcomingReservations,
        subscribersCount,
      },
      recentOrders: orders.slice(0, 8),
      revenueSeries,
      topProducts,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
