module.exports = {
  trailingComma: 'none',
  tabWidth: 2,
  useTabs: false,
  semi: false,
  singleQuote: true,
  jsxSingleQuote: true,
  arrowParens: 'avoid',
  printWidth: 80,
  singleAttributePerLine: true,
  quoteProps: 'as-needed',
  bracketSpacing: true,
  plugins: ['@trivago/prettier-plugin-sort-imports'],
  importOrder: [
    '^@?\\w',
    // Parent imports
    '^\\.\\.(?!/?$)',
    '^\\.\\./?$',
    // Other relative imports
    '^\\./(?=.*/)(?!/?$)',
    '^\\.(?!/?$)',
    '^\\./?$'
  ],
  importOrderSeparation: true,
  importOrderSortSpecifiers: true
}
