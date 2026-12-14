module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  res.status(200).json({
    status: true,
    service: "SnyderAPI",
    domain: "api.adamsnyder.my.id",
    version: "2.0.0",
    timestamp: new Date().toISOString(),
    uptime_seconds: Math.round(process.uptime()),
    runtime: "Vercel Serverless",
    operational: true
  });
};
