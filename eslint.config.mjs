import { defineConfig } from 'eslint/config';
import expoConfig from 'eslint-config-expo/flat.js';
import prettierPlugin from 'eslint-plugin-prettier';
import reactCompilerPlugin from 'eslint-plugin-react-compiler';

const ignores = [
  'dist/',
  'android/',
  'ios/',
  'design/',
  'screenshots/',
  'assets/',
  '.expo/',
  '.remember/',
  'node_modules/',
  'coverage/',
  'builds/',
  'replica/',
  'firebase.json',
  'google-services.json',
  '.firebase',
  '*-lock.json',
  'expo-env.d.ts',
];

export default defineConfig([
  {
    ignores,
  },
  expoConfig,
  {
    plugins: {
      prettier: prettierPlugin,
      'react-compiler': reactCompilerPlugin,
    },
    rules: {
      'prettier/prettier': 'error',
      'react-compiler/react-compiler': 'error',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'phosphor-react-native',
              message:
                "Import icons from '@/components/icons' instead of the root barrel to avoid Metro EMFILE and bundle bloat.",
            },
          ],
        },
      ],
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/immutability': 'off',
      'sort-imports': [
        'error',
        { ignoreCase: true, ignoreDeclarationSort: true },
      ],
      'import/order': [
        'error',
        {
          groups: [
            ['external', 'builtin'],
            'internal',
            ['sibling', 'parent'],
            'index',
          ],
          pathGroups: [
            {
              pattern: '@(react|react-native)',
              group: 'external',
              position: 'before',
            },
            {
              pattern: '@/**',
              group: 'internal',
            },
          ],
          pathGroupsExcludedImportTypes: [],
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'all',
          ignoreRestSiblings: false,
          argsIgnorePattern: '^_', // Add underscore to enforce Codacy linter to ignore unused param in a function declaration type,
          varsIgnorePattern: '^_',
        },
      ],
    },
  },
  {
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
]);
