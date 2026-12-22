import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['css/', '.local/', '.lighthouseci/'] },
  js.configs.recommended,
  {
    rules: {
      eqeqeq: 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'object-shorthand': 'error',
    },
  },
  {
    files: ['js/**/*.js'],
    // Leaflet comes from a CDN as the global L.
    languageOptions: { globals: { ...globals.browser, L: 'readonly' } },
  },
  {
    files: ['test/**/*.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.cjs'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
];
