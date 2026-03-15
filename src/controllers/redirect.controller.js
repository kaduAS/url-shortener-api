const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function redirect(req, res, next) {
  try {
    const { code } = req.params;

    const url = await prisma.url.findUnique({ where: { shortCode: code } });

    if (!url) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    if (url.expiresAt && new Date() > url.expiresAt) {
      return res.status(410).json({ error: 'This short URL has expired' });
    }

    await prisma.url.update({
      where: { shortCode: code },
      data: { clicks: { increment: 1 } },
    });

    await prisma.clickLog.create({
      data: {
        urlId: url.id,
        userAgent: req.headers['user-agent'] || null,
      },
    });

    return res.redirect(301, url.originalUrl);
  } catch (err) {
    next(err);
  }
}

module.exports = { redirect };
