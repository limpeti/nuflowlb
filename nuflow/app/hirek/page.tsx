import Link from "next/link";

// A Hírek a főoldal. A /hirek/ cím statikus exportnál is működő átirányítással a főoldalra visz.
export const metadata = { robots: { index: false }, alternates: { canonical: "/" } };

export default function NewsIndex() {
  return (
    <main className="container-nf py-16">
      <meta httpEquiv="refresh" content="0;url=/" />
      <p className="font-label text-sm">Átirányítás a <Link href="/" className="underline">hírekhez</Link>…</p>
    </main>
  );
}
