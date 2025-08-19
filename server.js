const express = require('express');
const path = require('path');
const https = require('https');
const fs = require('fs');

const app = express();
const PORT = process.env.WEBAPP_PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// CORS headers for Telegram
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Start server
if (process.env.USE_HTTPS === 'true' && fs.existsSync('cert.pem') && fs.existsSync('key.pem')) {
  // HTTPS for production (required for Telegram Mini Apps)
  const httpsOptions = {
    cert: fs.readFileSync('cert.pem'),
    key: fs.readFileSync('key.pem')
  };
  
  https.createServer(httpsOptions, app).listen(PORT, () => {
    console.log(`🌐 WebApp HTTPS server running on port ${PORT}`);
    console.log(`📱 Access at: https://your-domain.com:${PORT}`);
  });
} else {
  // HTTP for local development
  app.listen(PORT, () => {
    console.log(`🌐 WebApp HTTP server running on port ${PORT}`);
    console.log(`📱 Access at: http://localhost:${PORT}`);
    console.log('⚠️  Note: For production use with Telegram, HTTPS is required');
  });
}

module.exports = app;