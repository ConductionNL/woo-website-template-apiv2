exports.onCreateBabelConfig = ({ actions }) => {
  actions.setBabelPlugin({
    name: "@babel/plugin-transform-react-jsx",
    options: {
      runtime: "automatic",
    },
  });
};

// Always load root .env as the single source of truth
try {
  require("dotenv").config({ path: `${__dirname}/../.env`, override: true });
} catch (_) {
  /* .env is optional */
}

// In local development, proxy /api → remote API to avoid CORS
exports.onCreateDevServer = ({ app }) => {
  try {
    const { createProxyMiddleware } = require("http-proxy-middleware");
    const targetBase =
      process.env.DEV_PROXY_TARGET || process.env.GATSBY_API_BASE_URL;

    if (!targetBase || targetBase === "/api") return; // nothing to proxy

    app.use(
      "/api",
      createProxyMiddleware({
        target: targetBase,
        changeOrigin: true,
        secure: false,
        logLevel: "warn",
      }),
    );
  } catch (_) {
    // proxy is optional in dev; fail silently if missing
  }
};

exports.onCreateWebpackConfig = ({ stage, actions, getConfig, plugins }) => {
  const config = getConfig();

  if (config.optimization) {
    config.optimization.minimize = false;
  }

  if (stage === "build-javascript") {
    // No source maps in production, only to keep the build small: the source
    // is open source and public on GitHub, so hiding it is not the point
    config.devtool = false;

    // Tell anyone reading the shipped bundles where the full source lives
    config.plugins.push(
      plugins.banner({
        banner:
          "woo-website-template-apiv2 is open source (EUPL-1.2). The full source code is public at https://github.com/ConductionNL/woo-website-template-apiv2",
        test: /\.js$/,
      }),
    );
  }

  if (stage === "develop" || stage === "build-javascript") {
    const miniCssExtractPlugin = config.plugins?.find(
      (plugin) => plugin.constructor.name === "MiniCssExtractPlugin",
    );
    if (miniCssExtractPlugin) {
      miniCssExtractPlugin.options.ignoreOrder = true;
    }
  }

  actions.replaceWebpackConfig(config);
};
