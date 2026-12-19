import cloudflarePreset from '@cloudflare/oxlint-config'
import { defineConfig } from 'oxlint'
import { legacyOverrides } from './oxlint.legacy.ts'

// Bun 1.5.0 rejects the preset's option for this rule and then lints nothing: https://github.com/oven-sh/bun/issues/50852
const cloudflare = {
  ...cloudflarePreset,
  rules: { ...cloudflarePreset.rules, '@typescript-eslint/await-thenable': 'error' as const },
}

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: [...cloudflare.ignorePatterns, 'worker-configuration.d.ts', '.wrangler/**', 'dist/**'],
  overrides: [
    {
      // Worker code: console is the logging channel (Workers Logs captures every console call).
      files: ['src/**'],
      rules: { 'no-console': 'off' },
    },
    // Last, so it wins: the rules below at warn in the files that still break them (see oxlint.legacy.ts).
    ...legacyOverrides,
  ],
})
