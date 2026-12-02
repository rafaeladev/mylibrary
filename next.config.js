// next.config.js
// Domaines de couvertures que next/image peut optimiser (liste partagée avec
// src/lib/coverImage.ts, qui affiche les autres sans optimisation).
const coverHosts = require("./src/lib/cover-hosts.json");

const nextConfig = {
  images: {
    // Pas de protocole imposé : des couvertures anciennes sont en http.
    remotePatterns: coverHosts.map((hostname) => ({ hostname })),
  },
};

module.exports = nextConfig;
