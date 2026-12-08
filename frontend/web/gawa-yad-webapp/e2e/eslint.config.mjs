import playwright from 'eslint-plugin-playwright';
import appConfig from '../eslint.config.mjs';

const eslintConfig = [
  ...appConfig,
  playwright.configs['flat/recommended'],
  {
    files: ['**/*.ts', '**/*.js'],
    // Override or add rules here
    rules: {},
  },
];

export default eslintConfig;
