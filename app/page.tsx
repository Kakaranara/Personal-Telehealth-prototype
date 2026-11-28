import { readFile } from "node:fs/promises";
import path from "node:path";
import Script from "next/script";

export default async function Home() {
  "use cache";
  const markup = await readFile(path.join(process.cwd(), "app/landing.html"), "utf8");
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: markup }} />
      <Script src="/landing.js" strategy="afterInteractive" />
    </>
  );
}
