import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { url, filename } = req.query;

  if (!url) return res.status(400).send('URL is required');

  try {
    // جلب الملف من سيرفرات تيك توك عبر السيرفر (Server-to-Server)
    const response = await fetch(url as string, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      }
    });

    if (!response.ok) throw new Error('فشل السيرفر في الوصول للملف');

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // إعدادات الـ Headers لإجبار المتصفح على التحميل التلقائي
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${filename || 'tiktok_file'}"`);
    
    return res.send(buffer);
  } catch (error) {
    console.error('Download Error:', error);
    return res.status(500).send('حدث خطأ أثناء معالجة التحميل');
  }
}