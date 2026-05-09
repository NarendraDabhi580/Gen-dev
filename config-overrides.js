const NodePolyfillPlugin = require("node-polyfill-webpack-plugin");
const webpack = require("webpack");

module.exports = function override(config, env) {
  // do stuff with the webpack config...
  // exclude papaparse from babel-loader
  config.module.rules.forEach((rule) => {
    if (Array.isArray(rule.oneOf)) {
      rule.oneOf.forEach((one) => {
        if (one.loader && one.loader.includes("babel-loader") && one.exclude) {
          one.exclude = [one.exclude, /node_modules[\\/]papaparse/];
        }
      });
    }
  });

  config.plugins.push(
    new webpack.ProvidePlugin({
      process: "process/browser.js",
      Buffer: ["buffer", "Buffer"],
    }),
  );
  config.plugins.push(
    new NodePolyfillPlugin({
      excludeAliases: ["console"],
    }),
  );
  return config;
};
