const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [monorepoRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

const resolveFromWorkspace = (name) =>
  path.dirname(require.resolve(`${name}/package.json`, { paths: [projectRoot, monorepoRoot] }));

config.resolver.extraNodeModules = {
  react: resolveFromWorkspace('react'),
  'react-native': resolveFromWorkspace('react-native'),
};

module.exports = config;
