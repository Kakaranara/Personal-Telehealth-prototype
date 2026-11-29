import Image from "next/image";
import { notFound } from "next/navigation";
import catalog from "../../catalog.json";
import { AddToCart } from "../../cart/Cart";

export function generateStaticParams() {
  return catalog.map(({ slug }) => ({ slug }));
}

export default async function Treatment({ params }: PageProps<"/treatments/[slug]">) {
  const { slug } = await params;
  const item = catalog.find(t => t.slug === slug) ?? notFound();
  return <main className="wrap band quiz-layout">
    <Image className="plan-photo" src={item.image} width={600} height={500} alt={item.name + " sample packaging"} />
    <section className="plan-copy">
      {/* The static landing markup needs a document load to initialize its scripts. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/#treatments">← All treatments</a>
      <span>{item.category} · Demo plan</span>
      <h1>{item.name}</h1>
      <p>{item.tagline}</p>
      <h2>What’s included</h2>
      <p>{item.includes}</p>
      <strong>${item.priceFrom} / month</strong>
      <AddToCart id={item.id} />
    </section>
  </main>;
}
