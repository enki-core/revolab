import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { url, download, id, type } = req.query;

  // إذا كان الطلب من أجل التحميل المباشر (Proxy Download)
  if (download && id) {
    let target = "";
    if (type === 'nowm') target = `https://www.tikwm.com/video/?id=${id}&hd=1`;
    else if (type === 'wm') target = `https://www.tikwm.com/video/?id=${id}`;
    else target = `https://www.tikwm.com/video/music/${id}.mp3`;

    try {
      const response = await fetch(target);
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      res.setHeader('Content-Type', type === 'mp3' ? 'audio/mpeg' : 'video/mp4');
      res.setHeader('Content-Disposition', `attachment; filename=tiktok_${id}.${type === 'mp3' ? 'mp3' : 'mp4'}`);
      return res.send(buffer);
    } catch (e) {
      return res.status(500).send("Download failed");
    }
  }

  // إذا كان الطلب لجلب معلومات الفيديو (Fetch Data)
  try {
    const apiRes = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(url as string)}&hd=1`);
    const data = await apiRes.json();
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ code: -1, msg: "Server Error" });
  }
}