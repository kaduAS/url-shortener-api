const prisma = require('../utils/prisma');

// GET /api/analytics/:shortCode — detailed analytics for a URL
async function getUrlAnalytics(req, res) {
  const { shortCode } = req.params;

  try {
    const url = await prisma.url.findUnique({
      where: { shortCode },
      include: {
        clickLogs: {
          orderBy: { clickedAt: 'desc' },
          take: 50,
        },
      },
    });

    if (!url) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    // Group clicks by date (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentClicks = await prisma.clickLog.findMany({
      where: {
        urlId: url.id,
        clickedAt: { gte: sevenDaysAgo },
      },
      orderBy: { clickedAt: 'asc' },
    });

    // Build clicks per day map
    const clicksByDay = {};
    recentClicks.forEach((log) => {
      const day = log.clickedAt.toISOString().split('T')[0];
      clicksByDay[day] = (clicksByDay[day] || 0) + 1;
    });

    // Fill missing days with 0
    const dailyStats = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const day = date.toISOString().split('T')[0];
      dailyStats.push({ date: day, clicks: clicksByDay[day] || 0 });
    }

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;

    return res.json({
      shortCode: url.shortCode,
      shortUrl: `${baseUrl}/${url.shortCode}`,
      originalUrl: url.originalUrl,
      totalClicks: url.clicks,
      createdAt: url.createdAt,
      last7Days: dailyStats,
      recentActivity: url.clickLogs.slice(0, 10).map((log) => ({
        clickedAt: log.clickedAt,
        userAgent: log.userAgent,
        ip: log.ip,
      })),
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return res.status(500).json({ error: 'Failed to fetch analytics' });
  }
}

// GET /api/analytics/summary — top URLs by clicks
async function getSummary(req, res) {
  try {
    const topUrls = await prisma.url.findMany({
      take: 10,
      orderBy: { clicks: 'desc' },
      select: {
        shortCode: true,
        originalUrl: true,
        clicks: true,
        createdAt: true,
      },
    });

    const totalUrls = await prisma.url.count();
    const totalClicks = await prisma.clickLog.count();

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;

    return res.json({
      summary: {
        totalUrls,
        totalClicks,
      },
      topUrls: topUrls.map((url) => ({
        ...url,
        shortUrl: `${baseUrl}/${url.shortCode}`,
      })),
    });
  } catch (error) {
    console.error('Error fetching summary:', error);
    return res.status(500).json({ error: 'Failed to fetch summary' });
  }
}

module.exports = { getUrlAnalytics, getSummary };
