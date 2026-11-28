import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { posts } from "../posts";

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

async function getPost(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  return posts.find((post) => post.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPost(params);
  return { title: `${post.title} | prsonal.`, description: post.body };
}

export default async function Article({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPost(params);
  return (
    <main className="wrap band">
      <article className="blog-article">
        <Link href="/blog">← Back to blog</Link>
        <h1>{post.title}</h1>
        <p className="blog-intro">{post.body}</p>
        <div className="blog-cover">
          <Image src={post.image} alt="" fill sizes="(max-width: 800px) 90vw, 720px" />
        </div>
        {post.sections.map(({ heading, text }) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{text}</p>
          </section>
        ))}
      </article>
    </main>
  );
}
