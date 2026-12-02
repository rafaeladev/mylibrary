// next.config.js
const nextConfig = {
  images: {
    // Pas de protocole imposé : des couvertures anciennes sont en http.
    remotePatterns: [
      { hostname: "books.google.com" },
      { hostname: "images-na.ssl-images-amazon.com" },
      { hostname: "covers.openlibrary.org" },
    ],
  },
};

module.exports = nextConfig;
