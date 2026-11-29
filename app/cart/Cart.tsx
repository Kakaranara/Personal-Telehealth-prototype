"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import catalog from "../catalog.json";

const key = "prsonal.demo-cart.v1";
type Cart = Record<string, number>;

function readCart(): Cart {
  const raw = localStorage.getItem(key);
  let saved;
  try { saved = JSON.parse(raw ?? "{}"); } catch { return {}; }
  const cart: Cart = {};
  for (const { id } of catalog) {
    const qty = saved?.[id];
    if (Number.isInteger(qty) && qty > 0 && qty <= 99) cart[id] = qty;
  }
  return cart;
}

function updateCart(id: string, delta: number, remove = false) {
  const cart = readCart();
  const next = Math.min(99, (cart[id] ?? 0) + delta);
  if (remove || next <= 0) delete cart[id];
  else cart[id] = next;
  localStorage.setItem(key, JSON.stringify(cart));
  window.dispatchEvent(new Event("cart-change"));
  return cart;
}

export function NavbarCartCount() {
  useEffect(() => {
    function sync() {
      const link = document.querySelector(".nav-cart");
      const badge = link?.querySelector(".cart-count");
      if (!link || !badge) return;
      let total = 0;
      try { total = Object.values(readCart()).reduce((sum, qty) => sum + qty, 0); }
      catch { /* Storage may be disabled. */ }
      badge.textContent = String(total);
      link.setAttribute("aria-label", `View cart, ${total} ${total === 1 ? "item" : "items"}`);
    }
    sync();
    const events = ["cart-change", "storage", "pageshow"];
    events.forEach(event => window.addEventListener(event, sync));
    return () => events.forEach(event => window.removeEventListener(event, sync));
  }, []);
  return null;
}

function animateAddition(button: HTMLButtonElement) {
  const target = document.querySelector(".nav-cart");
  if (!target || !button.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const from = button.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const x = from.left + from.width / 2;
  const y = from.top + from.height / 2;
  const token = document.createElement("span");
  token.className = "cart-flight";
  token.textContent = "+1";
  token.setAttribute("aria-hidden", "true");
  token.style.left = `${x}px`;
  token.style.top = `${y}px`;
  document.body.append(token);
  const dx = to.left + to.width / 2 - x;
  const dy = to.top + to.height / 2 - y;
  const flight = token.animate([
    { transform: "translate(-50%, -50%) scale(1)" },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.45)` }
  ], { duration: 550, easing: "cubic-bezier(.45,.05,.35,1)" });
  flight.onfinish = flight.oncancel = () => token.remove();
}

// Static treatment pages render before the cart click handler is available.
const subscribeHydration = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function AddToCart({ id }: { id: string }) {
  const ready = useSyncExternalStore(subscribeHydration, clientReady, serverReady);
  const [message, setMessage] = useState("");
  function add(event: React.MouseEvent<HTMLButtonElement>) {
    try {
      if (readCart()[id] === 99) {
        setMessage("Your cart already has the maximum of 99 for this item.");
        return;
      }
      const cart = updateCart(id, 1);
      setMessage(`Added to cart · ${cart[id]} of this item`);
    } catch { setMessage("Enable browser storage to add items to your cart."); return; }
    animateAddition(event.currentTarget);
  }
  return <div><button className="btn" disabled={!ready} onClick={add}>Add to cart</button><p role="status">{message}</p></div>;
}

export function CartContents({ preview = false }: { preview?: boolean }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    function refresh() {
      try { setCart(readCart()); setError(""); }
      catch { setError("Enable browser storage to view your cart."); }
    }
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  function change(id: string, delta: number, remove = false) {
    try { setCart(updateCart(id, delta, remove)); setError(""); }
    catch { setError("Your browser could not save this change."); }
  }
  const items = catalog.filter(item => cart?.[item.id]);
  return <>
    {error && <p role="alert">{error}</p>}
    {cart && (items.length ? <>
      {items.map(item => <section className="cart-row" key={item.id}>
        <h2><a href={`/treatments/${item.slug}`}>{item.name}</a></h2>
        <p>${item.priceFrom} / month each</p>
        {preview ? <p>Qty {cart[item.id]}</p> : <div className="cart-controls">
          <button disabled={cart[item.id] <= 1} aria-label={`Decrease ${item.name} quantity`} onClick={() => change(item.id, -1)}>−</button>
          <span>Qty {cart[item.id]}</span>
          <button disabled={cart[item.id] >= 99} aria-label={`Increase ${item.name} quantity`} onClick={() => change(item.id, 1)}>+</button>
          <button onClick={() => change(item.id, 0, true)}>Remove</button>
        </div>}
      </section>)}
      <strong aria-live="polite">Monthly total · ${items.reduce((sum, t) => sum + t.priceFrom * cart[t.id], 0)}</strong>
    </> : <p>Your cart is empty.</p>)}
    <div className="cart-actions">
      {!preview && items.length > 0 && <a className="btn" href="/cart/consultation">Continue to consultation</a>}
      {/* The static landing markup needs a document load to initialize its scripts. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      {(!preview || cart && !items.length) && <a className={cart && !items.length ? "btn" : undefined} href="/#treatments">Browse treatments</a>}
      {preview && <a href="/cart">Back to cart</a>}
    </div>
  </>;
}
