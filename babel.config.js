const fs = require('fs');

const isNewRN = fs.existsSync('./node_modules/@react-native/babel-preset');

module.exports = {
  presets: [
    isNewRN
      ? 'module:@react-native/babel-preset'
      : 'module:metro-react-native-babel-preset',
  ],
  plugins: [
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        safe: false,
        allowUndefined: true,
      },
    ],
    ['@babel/plugin-transform-private-methods', { loose: true }],
    ['@babel/plugin-transform-class-properties', { loose: true }],
    ['@babel/plugin-transform-private-property-in-object', { loose: true }],
  ],
};
