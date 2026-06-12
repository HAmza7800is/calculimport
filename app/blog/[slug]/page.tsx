import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BLOG_POSTS, getPost } from "@/lib/blogPosts";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", publishedTime: post.date, title: post.title, description: post.description },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <article className="container-page max-w-3xl py-12">
      <Link href="/blog" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
        ← Volver al blog
      </Link>
      <header className="mt-6 animate-fade-up">
        <div className="flex flex-wrap gap-1.5">
          {post.tags.map((t) => (
            <span key={t} className="badge">{t}</span>
          ))}
        </div>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-4 text-sm text-slate-500">
          {new Date(post.date).toLocaleDateString("es-ES", { dateStyle: "long" })} · {post.readMinutes} min de lectura
        </p>
      </header>

      <div className="prose-custom mt-10 space-y-5">
        {post.content.map((block, i) =>
          block.startsWith("## ") ? (
            <h2 key={i} className="pt-4 text-xl font-bold text-slate-900">{block.slice(3)}</h2>
          ) : (
            <p key={i} className="leading-relaxed text-slate-700">{block}</p>
          )
        )}
      </div>

      <aside className="card mt-12 bg-brand-50 p-8 text-center shadow-none">
        <h2 className="text-lg font-bold text-slate-900">¿Listo para calcular tu importación?</h2>
        <p className="mt-2 text-sm text-slate-600">
          Pega el anuncio del coche que te interesa y obtén el coste total en segundos.
        </p>
        <Link href="/importar" className="btn-primary mt-5">Abrir la calculadora</Link>
      </aside>
    </article>
  );
}
