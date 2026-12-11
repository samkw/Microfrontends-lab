const path = require("node:path");
const webpack = require("webpack");
const { ModuleFederationPlugin } = webpack.container;
const rootPackage = require("../../package.json");

module.exports = {
  // The tiny entry makes this build compile independently; the exposed page is
  // fetched by the host through the federation container at runtime.
  entry: path.resolve(__dirname, "src/remote-entry.ts"),
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].[contenthash].js",
    publicPath: "auto",
    uniqueName: "microfrontendJourneys",
    clean: true,
  },
  resolve: {
    extensions: [".tsx", ".ts", ".js"],
    alias: {
      "@contracts": path.resolve(__dirname, "../../packages/contracts/src"),
    },
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        exclude: /node_modules/,
        use: { loader: "ts-loader", options: { transpileOnly: true } },
      },
    ],
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "journeys",
      filename: "remoteEntry.js",
      exposes: { "./JourneyBuilderPage": path.resolve(__dirname, "src/JourneyBuilderPage.tsx") },
      shared: {
        react: { singleton: true, requiredVersion: rootPackage.dependencies.react },
        "react-dom": { singleton: true, requiredVersion: rootPackage.dependencies["react-dom"] },
      },
    }),
  ],
  devServer: {
    port: 3003,
    hot: true,
    headers: { "Access-Control-Allow-Origin": "*" },
    client: { overlay: true },
  },
  optimization: { runtimeChunk: false },
};
