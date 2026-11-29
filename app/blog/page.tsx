import Image from "next/image";
import Link from "next/link";
import { posts } from "./posts";

export const metadata = { title: "Blog | prsonal." };

export default function Blog() {
  return (
    <main className="band wrap">
      <header className="section-head">
        {/* The static landing markup needs a document load to initialize its scripts. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/">← Back to prsonal.</a>
        <h1>Blog</h1>
      </header>
      <div className="blog-posts">
        {posts.map((post) => (
          <article className="card" key={post.title}>
            <div className="card-media">
              <Image src={post.image} alt="" fill sizes="(max-width: 850px) 90vw, 33vw" style={{ objectFit: "cover" }} />
            </div>
            <div className="card-body">
              <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
              <p>{post.body}</p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
