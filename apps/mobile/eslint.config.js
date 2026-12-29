// Flat ESLint config for the Expo/React Native mobile app.
// Uses the official eslint-config-expo flat entry (SDK 54).
const expoConfig = require("eslint-config-expo/flat");

module.exports = [
  {
    ignores: [".expo/**", "node_modules/**"],
  },
  ...expoConfig,
];
