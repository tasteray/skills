// Legacy findings from the @cloudflare/oxlint-config migration (2026-12-19).
// Each override lists the exact files that still break one rule and lowers it to 'warn'
// there only; the rule stays an error in every other file and in every new file.
// This list only shrinks: fix a file and delete its line, never add one. `bun lint` prints the
// remaining warning count, which is the burn-down number.
import type { OxlintOverride } from 'oxlint'

export const legacyOverrides: Array<OxlintOverride> = [
  // @nkzw/no-instanceof: 1 findings in 1 files on 2026-12-19.
  {
    files: [
      'src/crypto.ts',
    ],
    rules: { '@nkzw/no-instanceof': 'warn' },
  },
  // quality/no-unsafe-dictionary-type: 4 findings in 3 files on 2026-12-19.
  {
    files: [
      'src/routing.ts',
      'src/webhook.ts',
      'test/fixtures.ts',
    ],
    rules: { 'quality/no-unsafe-dictionary-type': 'warn' },
  },
  // typescript/consistent-type-imports: 1 findings in 1 files on 2026-12-19.
  {
    files: [
      'test/workers/env.d.ts',
    ],
    rules: { 'typescript/consistent-type-imports': 'warn' },
  },
  // typescript/no-empty-object-type: 1 findings in 1 files on 2026-12-19.
  {
    files: [
      'test/workers/env.d.ts',
    ],
    rules: { 'typescript/no-empty-object-type': 'warn' },
  },
  // typescript/no-non-null-assertion: 5 findings in 3 files on 2026-12-19.
  {
    files: [
      'src/html.ts',
      'src/routing.ts',
      'src/tokens.ts',
    ],
    rules: { 'typescript/no-non-null-assertion': 'warn' },
  },
  // typescript/no-unsafe-assignment: 3 findings in 3 files on 2026-12-19.
  {
    files: [
      'src/routing.ts',
      'src/user-hub.ts',
      'src/webhook.ts',
    ],
    rules: { 'typescript/no-unsafe-assignment': 'warn' },
  },
  // typescript/no-unsafe-type-assertion: 10 findings in 7 files on 2026-12-19.
  {
    files: [
      'src/directory.ts',
      'src/index.ts',
      'src/oauth.ts',
      'src/routing.ts',
      'src/slack.ts',
      'src/user-hub.ts',
      'test/workers/queue.test.ts',
    ],
    rules: { 'typescript/no-unsafe-type-assertion': 'warn' },
  },
];