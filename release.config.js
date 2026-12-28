/** @type {import('semantic-release').GlobalConfig} */
export default {
  branches: ['main'],
  plugins: [
    [
      '@semantic-release/commit-analyzer',
      {
        preset: 'conventionalcommits',
        // Until version 1, a breaking change moves 0.1.0 to 0.2.0.
        // Remove this rule to release 1.0.0.
        releaseRules: [{ breaking: true, release: 'minor' }],
      },
    ],
    [
      '@semantic-release/release-notes-generator',
      { preset: 'conventionalcommits' },
    ],
    // Creates the git tag's GitHub release. Nothing is published to npm yet.
    [
      '@semantic-release/github',
      {
        successComment: false,
        failComment: false,
        failTitle: false,
        releasedLabels: false,
      },
    ],
  ],
};
