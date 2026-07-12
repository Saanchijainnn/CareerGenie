export const getHealth = (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Backend API is running healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
};
