import { readFile } from "node:fs/promises";
import path from "node:path";
import Script from "next/script";

export default async function Home() {
  "use cache";
  const [landing, navbar] = await Promise.all(
    ["landing.html", "navbar.html"].map(file => readFile(path.join(process.cwd(), "app", file), "utf8"))
  );
  const markup = landing.replace("<!-- SITE NAVIGATION -->", () => navbar);
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: markup }} />
      <Script src="/landing.js" strategy="afterInteractive" />
      <Script src="/navbar.js" strategy="afterInteractive" />
    </>
  );
}
