import { CartContents } from "./Cart";

export const metadata = { title: "Your cart | prsonal." };

export default function CartPage() {
  return <main className="wrap band">
    <div className="blog-article">
      <header><p className="eyebrow">Demo cart</p><h1>Your cart</h1></header>
      <CartContents />
    </div>
  </main>;
}
