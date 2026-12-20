import type { NextConfig } from "next";

// Vercelen fut. A nyilvános oldalak build közben statikus HTML-ként készülnek el (generateStaticParams),
// csak az /admin és az /admin/api végpontok futnak szerveren (a GitHub-token így soha nem jut a böngészőbe).
// Az `output: "export"` ezért nincs beállítva: statikus exportban nem lehetne szerveroldali admin.
const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    unoptimized: true, // a képek úgy mennek ki, ahogy a repóban vannak (az admin feltöltéskor kicsinyít)
  },
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

export default nextConfig;
