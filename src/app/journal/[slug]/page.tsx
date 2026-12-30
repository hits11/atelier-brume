import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { connectDB } from "@/db/mongoose";
import BlogPost from "@/models/BlogPost";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const post = await BlogPost.findOne({ slug, isPublished: true }).lean();
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    alternates: { canonical: `/journal/${post.slug}` },
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      type: "article",
      url: `/journal/${post.slug}`,
      images: [{ url: post.featuredImage, alt: post.title }],
    },
  };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connectDB();
  const post = await BlogPost.findOne({ slug, isPublished: true }).lean();
  if (!post) notFound();

  const related = await BlogPost.find({
    _id: { $ne: post._id },
    isPublished: true,
  })
    .sort({ publishedAt: -1 })
    .limit(3)
    .lean();

  const paragraphs = post.content.split("\n\n").filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: post.featuredImage,
    datePublished: post.publishedAt,
    author: {
      "@type": "Person",
      name: post.authorName,
    },
  };

  return (
    <article className="bg-cream min-h-screen pt-28 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-3xl mx-auto px-5 sm:px-6">
        <Link
          href="/journal"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-coffee hover:text-espresso mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Journal</span>
        </Link>

        <header className="space-y-5 pb-10 border-b border-espresso/15">
          <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-coffee">
            <span>{post.category}</span>
            <span>·</span>
            <span>{post.readTimeMinutes} Min Read</span>
            <span>·</span>
            <span>{new Date(post.publishedAt).toLocaleDateString()}</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-espresso tracking-[-0.03em] leading-[1.0]">
            {post.title}
          </h1>
          <p className="text-lg text-espresso-ink/80 leading-relaxed">
            {post.excerpt}
          </p>
          <p className="text-xs uppercase tracking-[0.18em] text-espresso font-semibold pt-1">
            By {post.authorName} — {post.authorRole}
          </p>
        </header>

        <div className="relative aspect-[16/10] bg-sand/60 overflow-hidden border border-espresso/12 my-10">
          <Image
            src={post.featuredImage}
            alt={post.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 768px"
            className="object-cover"
          />
        </div>

        <div className="space-y-6 text-base md:text-lg text-espresso-ink/85 leading-relaxed">
          {paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-espresso/15">
            <h2 className="font-editorial text-3xl text-espresso mb-8">
              Further Reading
            </h2>
            <div className="divide-y divide-espresso/15 border-y border-espresso/15">
              {related.map((r) => (
                <Link
                  key={r._id.toString()}
                  href={`/journal/${r.slug}`}
                  className="py-5 flex items-baseline justify-between gap-4 group"
                >
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-coffee block mb-1">
                      {r.category}
                    </span>
                    <h3 className="font-editorial text-2xl text-espresso group-hover:text-coffee transition-colors">
                      {r.title}
                    </h3>
                  </div>
                  <ArrowRight className="w-4 h-4 text-coffee shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
