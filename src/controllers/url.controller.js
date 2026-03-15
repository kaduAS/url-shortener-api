const { PrismaClient } = require('@prisma/client');
const { generateShortCode, isValidUrl } = require('../utils/generateCode');

const prisma = new PrismaClient();
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function createUrl(req, res, next) {
  try {
    const { originalUrl, customCode, expiresInDays } = req.body;
    const userId = req.userId || null;

    if (!originalUrl) {
      return res.status(400).json({ error: 'originalUrl is required' });
    }

    if (!isValidUrl(originalUrl)) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    let shortCode = customCode || generateShortCode();

    if (customCode) {
      if (!/^[a-zA-Z0-9_-]{3,20}$/.test(customCode)) {
        return res.status(400).json({
          error: 'Custom code must be 3-20 characters (letters, numbers, _ and - only)',
        });
      }

      const existing = await prisma.url.findUnique({ where: { shortCode: customCode } });
      if (existing) {
        return res.status(409).json({ error: 'This custom code is already taken' });
      }
    }

    let expiresAt = null;
    if (expiresInDays) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + Number(expiresInDays));
    }

    const url = await prisma.url.create({
      data: { originalUrl, shortCode, userId, expiresAt },
    });

    return res.status(201).json({
      id: url.id,
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      shortUrl: `${BASE_URL}/${url.shortCode}`,
      clicks: url.clicks,
      expiresAt: url.expiresAt,
      createdAt: url.createdAt,
    });
  } catch (err) {
    next(err);
  }
}

async function listMyUrls(req, res, next) {
  try {
    const urls = await prisma.url.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        originalUrl: true,
        shortCode: true,
        clicks: true,
        expiresAt: true,
        createdAt: true,
      },
    });

    const urlsWithShortLink = urls.map((u) => ({
      ...u,
      shortUrl: `${BASE_URL}/${u.shortCode}`,
    }));

    return res.json({ total: urls.length, urls: urlsWithShortLink });
  } catch (err) {
    next(err);
  }
}

async function getUrlStats(req, res, next) {
  try {
    const { code } = req.params;

    const url = await prisma.url.findUnique({
      where: { shortCode: code },
      include: {
        clickLogs: {
          orderBy: { clickedAt: 'desc' },
          take: 10,
          select: { clickedAt: true, userAgent: true },
        },
      },
    });

    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    if (url.userId && url.userId !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    return res.json({
      id: url.id,
      originalUrl: url.originalUrl,
      shortUrl: `${BASE_URL}/${url.shortCode}`,
      shortCode: url.shortCode,
      clicks: url.clicks,
      expiresAt: url.expiresAt,
      createdAt: url.createdAt,
      recentClicks: url.clickLogs,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteUrl(req, res, next) {
  try {
    const { code } = req.params;

    const url = await prisma.url.findUnique({ where: { shortCode: code } });

    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    if (url.userId !== req.userId) {
      return res.status(403).json({ error: 'You can only delete your own URLs' });
    }

    await prisma.clickLog.deleteMany({ where: { urlId: url.id } });
    await prisma.url.delete({ where: { shortCode: code } });

    return res.json({ message: 'URL deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = { createUrl, listMyUrls, getUrlStats, deleteUrl };
