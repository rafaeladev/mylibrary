// Même liste que images.remotePatterns dans next.config.js.
import coverHosts from "./cover-hosts.json";

const DEFAULT_COVER = "/default-placeholder.png";

/**
 * Props `src` et `unoptimized` à passer à next/image pour une couverture.
 * next/image refuse les domaines absents de next.config.js : une couverture
 * venue d'ailleurs (URL saisie à la main) est donc affichée sans optimisation.
 */
export function coverImageProps(img: string | null | undefined) {
  let hostname: string;
  try {
    hostname = new URL(img ?? "").hostname;
  } catch {
    return { src: DEFAULT_COVER, unoptimized: false };
  }
  return { src: img as string, unoptimized: !coverHosts.includes(hostname) };
}
