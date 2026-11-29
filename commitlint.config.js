export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 72],
    'scope-enum': [
      1,
      'always',
      [
        'chat',
        'conversation',
        'rating',
        'sources',
        'ui',
        'api',
        'config',
        'deps',
        'ci',
        'a11y',
        'domain',
        'application',
      ],
    ],
  },
}
