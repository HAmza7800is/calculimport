import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BLOG_POSTS } from "@/lib/blogPosts";

export const metadata: Metadata = {
  title: "Blog de importación de vehículos",
  description:
    "Guías, normativa y consejos prácticos para importar coches a España: impuestos, ITV, matrículas temporales y planificación del viaje de recogida.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const [featured, ...rest] = BLOG_POSTS;
  return (
    <div className="container-page py-12">
      <header className="max-w-3xl animate-fade-up">
        <span className="badge">Blog</span>
        <h1 className="section-title mt-3">Guías y novedades sobre importación</h1>
        <p className="mt-3 text-lg text-white/65">
          Normativa, trámites y consejos reales para que importar tu coche sea un proceso sin sustos.
        </p>
      </header>

      <Link href={`/blog/${featured.slug}`} className="card group mt-10 block overflow-hidden">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-48 lg:min-h-full">
            {featured.coverImage ? (
              <Image
                src={featured.coverImage}
                alt={featured.title}
                fill
                unoptimized
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full min-h-48 items-center justify-center bg-gradient-to-br from-brand-700 to-brand-500 p-10" aria-hidden />
            )}
          </div>
          <div className="p-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#3b9dff]">Destacado</p>
            <h2 className="mt-2 text-2xl font-bold text-white group-hover:text-[#3b9dff]">{featured.title}</h2>
            <p className="mt-3 leading-relaxed text-white/65">{featured.description}</p>
            <p className="mt-4 text-sm text-white/45">
              {new Date(featured.date).toLocaleDateString("es-ES", { dateStyle: "long" })} · {featured.readMinutes} min de lectura
            </p>
          </div>
        </div>
      </Link>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((post, i) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="card group flex flex-col p-7 animate-fade-up"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex flex-wrap gap-1.5">
              {post.tags.map((t) => (
                <span key={t} className="badge">{t}</span>
              ))}
            </div>
            <h2 className="mt-3 font-bold text-white group-hover:text-[#3b9dff]">{post.title}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-white/65">{post.description}</p>
            <p className="mt-4 text-xs text-white/45">
              {new Date(post.date).toLocaleDateString("es-ES", { dateStyle: "long" })} · {post.readMinutes} min
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
