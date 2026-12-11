const path = require("node:path");
const webpack = require("webpack");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = webpack.container;
const rootPackage = require("../../package.json");

module.exports = {
  entry: path.resolve(__dirname, "src/index.tsx"),
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].[contenthash].js",
    publicPath: "auto",
    uniqueName: "microfrontendShell",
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
      {
        test: /\.css$/,
        use: ["style-loader", "css-loader"],
      },
    ],
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "shell",
      remotes: {
        analytics: "analytics@http://localhost:3001/remoteEntry.js",
        campaigns: "campaigns@http://localhost:3002/remoteEntry.js",
        journeys: "journeys@http://localhost:3003/remoteEntry.js",
      },
      shared: {
        react: {
          singleton: true,
          requiredVersion: rootPackage.dependencies.react,
        },
        "react-dom": {
          singleton: true,
          requiredVersion: rootPackage.dependencies["react-dom"],
        },
      },
    }),
    new HtmlWebpackPlugin({ template: path.resolve(__dirname, "public/index.html") }),
  ],
  devServer: {
    port: 3000,
    historyApiFallback: true,
    hot: true,
    headers: { "Access-Control-Allow-Origin": "*" },
    client: { overlay: true },
  },
  optimization: { runtimeChunk: false },
};
