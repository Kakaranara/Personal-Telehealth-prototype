import { readFile } from "node:fs/promises";
import path from "node:path";
import Script from "next/script";

export default async function InteriorLayout({ children }: { children: React.ReactNode }) {
  "use cache";
  const navbar = await readFile(path.join(process.cwd(), "app/navbar.html"), "utf8");
  const markup = navbar.replaceAll('href="#top"', 'href="/"').replaceAll('href="#', 'href="/#');
  return (
    <>
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: markup }} />
      {children}
      <Script src="/navbar.js" strategy="afterInteractive" />
      <NavbarCartCount />
    </>
  );
}
import { NavbarCartCount } from "./cart/Cart";
