import type { NextConfig } from "next";

// Statikus export: `npm run build` után az `out/` mappa egy kész weboldal (index.html + fájlok),
// ami bármilyen tárhelyre feltölthető FTP-vel. Ha később szerver kell (admin, Supabase-írás),
// vedd ki az `output: "export"` sort, és telepítsd Vercelre.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true, // /media/ → media/index.html: sima tárhelyen is működik
  images: {
    unoptimized: true, // statikus exportnál nincs képoptimalizáló szerver
    // Később, szerveres üzemben: Supabase Storage domain, pl.
    // remotePatterns: [{ protocol: "https", hostname: "<projekt>.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
};

export default nextConfig;
