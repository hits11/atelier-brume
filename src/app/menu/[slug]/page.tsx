import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { connectDB } from "@/db/mongoose";
import Product from "@/models/Product";
import Review from "@/models/Review";
import { ProductDetailClient } from "@/components/menu/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const product = await Product.findOne({ slug }).lean();
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.shortDescription,
    alternates: { canonical: `/menu/${product.slug}` },
    openGraph: {
      title: `${product.name} | Atelier Brume`,
      description: product.shortDescription,
      url: `/menu/${product.slug}`,
      images: [{ url: product.image, alt: product.name }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connectDB();

  const product = await Product.findOne({ slug }).lean();
  if (!product) notFound();

  const [related, reviews] = await Promise.all([
    Product.find({
      _id: { $ne: product._id },
      isAvailable: true,
      $or: [{ categorySlug: product.categorySlug }, { isSignature: true }],
    })
      .sort({ isFeatured: -1, sortOrder: 1 })
      .limit(4)
      .lean(),
    Review.find({ productId: product._id, isApproved: true })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: product.image,
    category: product.categoryName,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "USD",
      availability: product.isAvailable
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={JSON.parse(JSON.stringify(product))}
        related={JSON.parse(JSON.stringify(related))}
        initialReviews={JSON.parse(JSON.stringify(reviews))}
      />
    </>
  );
}
