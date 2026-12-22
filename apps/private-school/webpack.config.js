const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
const { NxReactWebpackPlugin } = require('@nx/react/webpack-plugin');
const { join } = require('path');
const webpack = require('webpack');
const dotenv = require('dotenv');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');

// ==========================================
// ENVIRONMENT DETECTION
// ==========================================

const buildEnv = process.env.APP_ENV || 'development';
const isProduction = buildEnv === 'production';

// ==========================================
// LOAD ENVIRONMENT FILE
// ==========================================

const envFile = isProduction ? '.env.production' : '.env.development';
const envPath = join(__dirname, envFile);

const envResult = dotenv.config({
  path: envPath,
  override: true,
});

if (envResult.error) {
  throw new Error(`Environment file not found: ${envPath}`);
}

const envVariables = envResult.parsed || {};
const apiBaseUrl = envVariables.API_BASE_URL;
const appBaseUrl = envVariables.APP_BASE_URL || '';

if (!apiBaseUrl) {
  throw new Error(`API_BASE_URL is missing in ${envFile}`);
}

// ==========================================
// BUILD INFORMATION
// ==========================================

console.log('\n================================');
console.log('BUILD ENV:', buildEnv);
console.log('ENV FILE:', envFile);
console.log('BUILD API URL:', apiBaseUrl);
console.log('BUILD APP URL:', appBaseUrl);
console.log('PRODUCTION MODE:', isProduction);
console.log('================================\n');

// ==========================================
// WEBPACK CONFIGURATION
// ==========================================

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

  optimization: {
    minimize: isProduction,
    minimizer: [
      '...', // Webpack ka default TerserPlugin (JS minification) rakhta hai
      new CssMinimizerPlugin({
        minimizerOptions: {
          preset: [
            'default',
            {
              calc: false,
            },
          ],
        },
      }),
    ],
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
        styles: false, // Nx ka default CSS minimizer band kiya taaki upar wala config chale
      },
    }),

    new NxReactWebpackPlugin(),

    new webpack.DefinePlugin({
      'process.env.API_BASE_URL': JSON.stringify(apiBaseUrl),
      'process.env.APP_BASE_URL': JSON.stringify(appBaseUrl),
    }),

    new webpack.NormalModuleReplacementPlugin(
      /@mantine[\\/]core[\\/]esm[\\/]core[\\/]utils[\\/]get-env[\\/]get-env\.mjs$/,
      join(__dirname, 'src/shims/mantine-get-env.js')
    ),
  ],
};
