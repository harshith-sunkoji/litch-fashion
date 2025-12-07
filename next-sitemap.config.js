/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: "https://litchfashions.com",
  generateRobotsTxt: true,
  // Exclude pages you don’t want indexed
  exclude: ["/cart", "/signin", "/wishlist", "/address"],

  // Customize priority per route
  transform: async (config, path) => {
    let priority = 0.7;

    if (path === "/") priority = 1.0;
    if (path === "/shop") priority = 0.9;
    if (path.startsWith("/product")) priority = 0.8;

    return {
      loc: path,
      changefreq: "daily",
      priority,
      lastmod: new Date().toISOString(),
    };
  },
};
