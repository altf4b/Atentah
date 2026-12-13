/** GET /api/health e GET /api/v1/health */
export function healthCheck(_req, res) {
  res.status(200).json({
    success: true,
    message: 'API operacional.',
    data: {
      status: 'ok',
      environment: process.env.NODE_ENV ?? 'development',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
}
