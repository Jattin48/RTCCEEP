export function getHealth(req, res) {
  res.status(200).json({
    success: true,
    message: "SHNOOR API is running.",
    data: {
      service: "shnoor-backend",
      status: "healthy",
      timestamp: new Date().toISOString()
    }
  });
}
