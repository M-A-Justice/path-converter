const path = require('path');
const MinimizerPlugin = require('minimizer-webpack-plugin');

module.exports = {
  devtool: 'source-map',
  entry: path.resolve(__dirname, 'client', 'src', 'index.jsx'),
  output: {
    path: path.resolve(__dirname, 'public', 'dist'),
    filename: 'bundle.js',
    clean: true,
    hashFunction: 'xxhash64',
  },
  optimization: {
    // Keep Terser explicitly: the Webpack 5.114 default produces an empty React root.
    minimizer: [new MinimizerPlugin({ minify: MinimizerPlugin.terserMinify })],
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: ['babel-loader'],
      },
    ],
  },
  resolve: {
    extensions: ['.js', '.jsx'],
  },
};
