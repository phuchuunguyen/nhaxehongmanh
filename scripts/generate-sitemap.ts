import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

// Cấu hình tên miền chính thức của Nhà Xe Hồng Mạnh
const BASE_URL = process.env.SITE_URL || 'https://nhaxehongmanh.vercel.app';
const currentDate = new Date().toISOString().split('T')[0];

interface SitemapUrl {
  loc: string;
  lastmod: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: string;
  images?: Array<{
    loc: string;
    title: string;
    caption?: string;
  }>;
}

// Danh sách trang & anchor điều hướng chính thức
const pages: SitemapUrl[] = [
  {
    loc: `${BASE_URL}/`,
    lastmod: currentDate,
    changefreq: 'daily',
    priority: '1.0',
    images: [
      {
        loc: `${BASE_URL}/images/xe-hong-manh-dau-81H03761.svg`,
        title: 'Đầu xe Limousine JAC Sunray VIP 81H-037.61 Nhà Xe Hồng Mạnh',
        caption: 'Xe khách Limousine VIP Gia Lai - Bình Định đón trả tận nơi'
      },
      {
        loc: `${BASE_URL}/images/xe-hong-manh-duoi-81H03761.svg`,
        title: 'Đuôi xe Limousine VIP Hồng Mạnh 81H-037.61 - Hotline 098.152.4444',
        caption: 'Xe Limousine chính chủ tuyến Ia Grai - Pleiku - Phù Cát - Bồng Sơn - Hoài Ân'
      },
      {
        loc: `${BASE_URL}/images/khoang-ghe-vip-sunray.svg`,
        title: 'Khoang ghế da Limousine VIP ngả lưng massage cao cấp',
        caption: 'Ghế bọc da êm ái, cổng sạc điện thoại, điều hòa riêng biệt'
      },
      {
        loc: `${BASE_URL}/images/tran-xe-led-la-ban-3d.svg`,
        title: 'Trần xe Limousine LED ánh sao la bàn 3D sang trọng',
        caption: 'Hệ thống đèn LED trần bầu trời sao thư giãn'
      },
      {
        loc: `${BASE_URL}/images/bien-tuyen-chinh-thuc.svg`,
        title: 'Biển hiệu tuyến cố định chính thức Nhà Xe Hồng Mạnh Gia Lai Bình Định',
        caption: 'Lịch trình xuất bến cố định hàng ngày 05h00 và 10h00'
      },
      {
        loc: `${BASE_URL}/images/ban-do-quoc-lo-19.svg`,
        title: 'Bản đồ lộ trình di chuyển Quốc Lộ 19 qua đèo An Khê',
        caption: 'Tuyến đường kết nối Gia Lai và Bình Định êm ái, an toàn'
      }
    ]
  },
  {
    loc: `${BASE_URL}/#dat-ve`,
    lastmod: currentDate,
    changefreq: 'daily',
    priority: '0.9'
  },
  {
    loc: `${BASE_URL}/#schedule`,
    lastmod: currentDate,
    changefreq: 'weekly',
    priority: '0.9'
  },
  {
    loc: `${BASE_URL}/#cargo`,
    lastmod: currentDate,
    changefreq: 'weekly',
    priority: '0.85'
  },
  {
    loc: `${BASE_URL}/#maps`,
    lastmod: currentDate,
    changefreq: 'weekly',
    priority: '0.85'
  },
  {
    loc: `${BASE_URL}/#gallery`,
    lastmod: currentDate,
    changefreq: 'weekly',
    priority: '0.8'
  },
  {
    loc: `${BASE_URL}/#stations`,
    lastmod: currentDate,
    changefreq: 'monthly',
    priority: '0.8'
  },
  {
    loc: `${BASE_URL}/#about`,
    lastmod: currentDate,
    changefreq: 'monthly',
    priority: '0.7'
  }
];

export function generateSitemapXml(): string {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n';
  xml += '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n';

  for (const page of pages) {
    xml += '  <url>\n';
    xml += `    <loc>${page.loc}</loc>\n`;
    xml += `    <lastmod>${page.lastmod}</lastmod>\n`;
    xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
    xml += `    <priority>${page.priority}</priority>\n`;

    if (page.images && page.images.length > 0) {
      for (const img of page.images) {
        xml += '    <image:image>\n';
        xml += `      <image:loc>${img.loc}</image:loc>\n`;
        xml += `      <image:title>${escapeXml(img.title)}</image:title>\n`;
        if (img.caption) {
          xml += `      <image:caption>${escapeXml(img.caption)}</image:caption>\n`;
        }
        xml += '    </image:image>\n';
      }
    }

    xml += '  </url>\n';
  }

  xml += '</urlset>\n';
  return xml;
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

export function runGenerator() {
  const xmlContent = generateSitemapXml();

  // 1. Luôn ghi vào thư mục public/ để Vite sao chép tự động
  const publicDir = path.resolve(projectRoot, 'public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }
  const publicSitemapPath = path.resolve(publicDir, 'sitemap.xml');
  fs.writeFileSync(publicSitemapPath, xmlContent, 'utf-8');
  console.log(`[Sitemap Generator] Đã tạo thành công: ${publicSitemapPath}`);

  // 2. Nếu thư mục dist/ đã tồn tại (sau khi build), ghi trực tiếp vào dist/
  const distDir = path.resolve(projectRoot, 'dist');
  if (fs.existsSync(distDir)) {
    const distSitemapPath = path.resolve(distDir, 'sitemap.xml');
    fs.writeFileSync(distSitemapPath, xmlContent, 'utf-8');
    console.log(`[Sitemap Generator] Đã cập nhật bản build: ${distSitemapPath}`);
  }
}

// Chạy trực tiếp nếu file được gọi bằng node/tsx
if (process.argv[1] && (process.argv[1].endsWith('generate-sitemap.ts') || process.argv[1].endsWith('generate-sitemap.js'))) {
  runGenerator();
}
