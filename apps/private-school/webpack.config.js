
const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
const { NxReactWebpackPlugin } = require('@nx/react/webpack-plugin');
const { join } = require('path');
const webpack = require('webpack');

const isProduction = process.env.NODE_ENV === 'production';

// Load API URL from environment
const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:5000/api';
console.log('BUILD ENV:', process.env.NODE_ENV);
console.log('ENV FILE:', isProduction ? '.env.production' : '.env.development');
console.log('BUILD API URL:', apiBaseUrl);
module.exports = {
  output: {
    path: join(__dirname, 'dist/private-school'),
  },

  devServer: {
    port: 4200,
    historyApiFallback: {
      index: '/index.html',
      disableDotRule: true,
      htmlAcceptHeaders: ['text/html', 'application/xhtml+xml'],
    },
  },

  plugins: [
    new NxAppWebpackPlugin({
      tsConfig: './tsconfig.app.json',
      compiler: 'babel',
      main: './src/main.tsx',
      index: './src/index.html',
      baseHref: '/',
      assets: ['./src/favicon.ico', './src/assets'],
      styles: ['./src/styles.css'],
      outputHashing: isProduction ? 'all' : 'none',
      optimization: {
        scripts: isProduction,
        styles: false,
      },
    }),

    new NxReactWebpackPlugin(),

    new webpack.DefinePlugin({
      'process.env.API_BASE_URL': JSON.stringify(apiBaseUrl),
    }),

    new webpack.NormalModuleReplacementPlugin(
      /@mantine[\\/]core[\\/]esm[\\/]core[\\/]utils[\\/]get-env[\\/]get-env\.mjs$/,
      join(__dirname, 'src/shims/mantine-get-env.js')
    ),
  ],
};
