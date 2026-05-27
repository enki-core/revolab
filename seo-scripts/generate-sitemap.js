import fs from "fs";
import path from "path";

const baseUrl = "https://lab.rvlb.org";
const distDir = "./dist";
const outFile = "./dist/sitemap.xml";

function collectHtmlFiles(dir, basePath = "") {
  const results = [];

  if (!fs.existsSync(dir)) {
    return results;
  }

  const list = fs.readdirSync(dir);

  list.forEach(file => {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);

    if (stat && stat.isDirectory()) {
      const subPath = path.join(basePath, file);
      results.push(...collectHtmlFiles(full, subPath));
    } else if (file.endsWith('.html')) {
      const relativePath = path.join(basePath, file).replace(/\\/g, '/');
      let url = `${baseUrl}${relativePath.startsWith('/') ? '' : '/'}${relativePath}`;

      // If it's index.html, remove filename and keep directory path (ending with /)
      if (file === 'index.html') {
        url = url.replace(/\/index\.html$/, '/');
      }

      let lastmod = stat.mtime.toISOString();

      results.push({ url, lastmod });
    }
  });

  return results;
}

// Collect all HTML files
const urls = [];

if (fs.existsSync(path.join(distDir, "index.html"))) {
  const stat = fs.statSync(path.join(distDir, "index.html"));
  urls.push({
    url: baseUrl,
    lastmod: stat.mtime.toISOString()
  });
}

// Generate sitemap.xml
let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

urls.forEach(item => {
  xml += `  <url>\n`;
  xml += `    <loc>${item.url}</loc>\n`;
  xml += `    <lastmod>${item.lastmod}</lastmod>\n`;
  xml += `  </url>\n`;
});

xml += `</urlset>`;

fs.writeFileSync(outFile, xml, "utf-8");

console.log(`✓ sitemap.xml generated (${urls.length} URL(s))`);
