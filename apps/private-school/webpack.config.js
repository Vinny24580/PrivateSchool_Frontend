const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
const { NxReactWebpackPlugin } = require('@nx/react/webpack-plugin');
const { join } = require('path');
const webpack = require('webpack');
const dotenv = require('dotenv');

const isProduction = process.env.NODE_ENV === 'production';

// Load environment file from apps/private-school
const envFile = isProduction
  ? '.env.production'
  : '.env.development';

const envPath = join(__dirname, envFile);

const envResult = dotenv.config({ path: envPath });

if (envResult.error) {
  throw new Error(`Environment file not found: ${envPath}`);
}

// Read environment variables
const apiBaseUrl = process.env.API_BASE_URL;
const appBaseUrl = process.env.APP_BASE_URL || '';

if (!apiBaseUrl) {
  throw new Error('API_BASE_URL is missing in ' + envFile);
}

// Development mein CORS bypass karne ke liye proxy path (/api) use karein
const resolvedApiUrl = isProduction ? apiBaseUrl : '/api';

console.log('BUILD ENV:', process.env.NODE_ENV);
console.log('ENV FILE:', envFile);
console.log('BUILD API URL:', resolvedApiUrl);
console.log('BUILD APP URL:', appBaseUrl);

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
    proxy: [
      {
        context: ['/api'],
        target: appBaseUrl || 'https://stagingpsapi.hryedumis.gov.in',
        changeOrigin: true,
        secure: false,
      },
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
        styles: false,
      },
    }),

    new NxReactWebpackPlugin(),

    new webpack.DefinePlugin({
      'process.env.API_BASE_URL': JSON.stringify(resolvedApiUrl),
      'process.env.APP_BASE_URL': JSON.stringify(appBaseUrl),
    }),

    new webpack.NormalModuleReplacementPlugin(
      /@mantine[\\/]core[\\/]esm[\\/]core[\\/]utils[\\/]get-env[\\/]get-env\.mjs$/,
      join(__dirname, 'src/shims/mantine-get-env.js')
    ),
  ],
};



// const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
// const { NxReactWebpackPlugin } = require('@nx/react/webpack-plugin');
// const { join } = require('path');
// const webpack = require('webpack');
// const dotenv = require('dotenv');

// const isProduction = process.env.NODE_ENV === 'production';

// // Load environment file from apps/private-school
// const envFile = isProduction
//   ? '.env.production'
//   : '.env.development';

// const envPath = join(__dirname, envFile);

// const envResult = dotenv.config({ path: envPath });

// if (envResult.error) {
//   throw new Error(`Environment file not found: ${envPath}`);
// }

// // Read environment variables
// const apiBaseUrl = process.env.API_BASE_URL;
// const appBaseUrl = process.env.APP_BASE_URL || '';

// if (!apiBaseUrl) {
//   throw new Error('API_BASE_URL is missing in ' + envFile);
// }

// console.log('BUILD ENV:', process.env.NODE_ENV);
// console.log('ENV FILE:', envFile);
// console.log('BUILD API URL:', apiBaseUrl);
// console.log('BUILD APP URL:', appBaseUrl);

// module.exports = {
//   output: {
//     path: join(__dirname, 'dist/private-school'),
//   },

//   devServer: {
//     port: 4200,
//     historyApiFallback: {
//       index: '/index.html',
//       disableDotRule: true,
//       htmlAcceptHeaders: ['text/html', 'application/xhtml+xml'],
//     },
//   },

//   plugins: [
//     new NxAppWebpackPlugin({
//       tsConfig: './tsconfig.app.json',
//       compiler: 'babel',
//       main: './src/main.tsx',
//       index: './src/index.html',
//       baseHref: '/',
//       assets: ['./src/favicon.ico', './src/assets'],
//       styles: ['./src/styles.css'],
//       outputHashing: isProduction ? 'all' : 'none',
//       optimization: {
//         scripts: isProduction,
//         styles: false,
//       },
//     }),

//     new NxReactWebpackPlugin(),

//     new webpack.DefinePlugin({
//       'process.env.API_BASE_URL': JSON.stringify(apiBaseUrl),
//       'process.env.APP_BASE_URL': JSON.stringify(appBaseUrl),
//     }),

//     new webpack.NormalModuleReplacementPlugin(
//       /@mantine[\\/]core[\\/]esm[\\/]core[\\/]utils[\\/]get-env[\\/]get-env\.mjs$/,
//       join(__dirname, 'src/shims/mantine-get-env.js')
//     ),
//   ],
// };
