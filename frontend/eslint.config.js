const globals = require('globals')
const neostandard = require('neostandard')
const pluginVue = require('eslint-plugin-vue')

// neostandard is the flat-config successor of eslint-config-standard (#153): @vue/eslint-config-standard 9
// supports eslint 9 only. It brings the same style: two-space indent, single quotes, no semicolons.
module.exports = [
  { ignores: ['dist/**', 'playwright-report/**', 'test-results/**'] },
  ...neostandard({ files: ['**/*.vue'], env: ['browser', 'node'] }),
  ...pluginVue.configs['flat/essential'],
  {
    // The no-console disables only matter in a production lint; eslint 8 did not report them otherwise.
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    rules: {
      'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      'vue/multi-word-component-names': 'off',
      'vue/no-reserved-component-names': 'off'
    }
  },
  {
    files: ['**/*.vue'],
    languageOptions: { globals: globals.browser }
  }
]
