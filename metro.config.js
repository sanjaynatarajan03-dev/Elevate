const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const denoModulesPattern = /supabase[/\\]functions[/\\]node_modules[/\\].*/;
const existingBlockList = config.resolver.blockList;

config.resolver.blockList = Array.isArray(existingBlockList)
  ? [...existingBlockList, denoModulesPattern]
  : existingBlockList
  ? [existingBlockList, denoModulesPattern]
  : [denoModulesPattern];

module.exports = config;
