/**
 * Development proxy (picked up automatically by react-scripts).
 * Every request to /api/... made by the React app on http://localhost:3000 is
 * forwarded to the Node/Express back end, so no CORS setup is needed.
 * Change the target with REACT_APP_API_URL in frontend/.env if your back end
 * runs on a different port.
 */
const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function setupProxy(app) {
  app.use(
    "/api",
    createProxyMiddleware({
      target: process.env.REACT_APP_API_URL || "http://localhost:5000",
      changeOrigin: true,
    })
  );
};
