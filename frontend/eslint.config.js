import pluginVue from 'eslint-plugin-vue';

import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'public/**', 'src/mocks/mockServiceWorker.js'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "VariableDeclarator:not([id.type='ObjectPattern']) > CallExpression[callee.name='defineProps']",
          message: 'Используйте деструктуризацию defineProps().',
        },
      ],
    },
  },
  {
    files: ['src/**/ui/*.vue'],
    rules: { 'vue/multi-word-component-names': 'off' },
  },
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  prettier,
  {
    plugins: { 'simple-import-sort': simpleImportSort },
    rules: {
      curly: ['error', 'all'],
      'simple-import-sort/imports': [
        'error',
        {
          groups: [
            ['^vue$', '^vue-router$', '^(?:@vue/|@vitejs/plugin-vue|vue-|pinia|eslint-plugin-vue)'],
            ['^\\u0000?(?!@/|\\.)'],
            ['^@/'],
            ['^\\.'],
          ],
        },
      ],
    },
  },
);
