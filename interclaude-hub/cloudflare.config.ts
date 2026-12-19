import { bindings, defineConfig, exports } from 'cf/config'

export default defineConfig(({ mode }) => {
  const env = {
    USER_HUB: bindings.durableObject({ worker: 'interclaude-hub', exportName: 'UserHub' }),
    DIRECTORY: bindings.durableObject({ worker: 'interclaude-hub', exportName: 'Directory' }),
    // Routing is by team id and label id, so renaming the team or the label in Linear does not break it.
    LINEAR_TEAM_ID: bindings.text('29062cef-57b2-473f-9363-54166b22ac17'),
    LABEL_SHARED_CLAUDE_ID: bindings.text('d3d4ec48-f359-453a-ab1f-a836b0d7c3b4'),
    LINEAR_ORG_URL_KEY: bindings.text('tasteray'),
    SLACK_CHANNEL_ID: bindings.text('C0CJECFD8QP'),
    SLACK_CLAUDE_USER_ID: bindings.text('U09JLS5J7PT'),
    STATE_APPROVED: bindings.text('Zatwierdzone'),
    STATE_REVIEW: bindings.text('Do sprawdzenia'),
    STATES_CLOSED: bindings.text('Gotowe,Odrzucone'),
    LABEL_SHARED_CLAUDE: bindings.text('interclaude-slack'),
    // Optional variable, not set: SHARED_CLAUDE_LINEAR_USER_ID.
    // A deploy stops when one of these is not set on the Worker.
    LINEAR_WEBHOOK_SECRET: bindings.secret(),
    LINEAR_OAUTH_CLIENT_ID: bindings.secret(),
    LINEAR_OAUTH_CLIENT_SECRET: bindings.secret(),
  }
  // Optional secrets, not set on the Worker. A deploy would require them if they were declared for it;
  // it keeps undeclared ones. Local dev reads from .dev.vars only the names declared here.
  const devEnv = {
    ...env,
    SLACK_BOT_TOKEN: bindings.secret(),
    LINEAR_API_KEY: bindings.secret(),
    DEBUG_TOKEN: bindings.secret(),
  }
  return {
    accountId: '10a644aff87185c71e6d1a8dc32f8a8d',
    worker: {
      name: 'interclaude-hub',
      entrypoint: 'src/index.ts',
      compatibilityDate: '2026-01-04',
      observability: { enabled: true },
      env: mode === 'development' ? devEnv : env,
      exports: {
        UserHub: exports.durableObject({ storage: 'sqlite' }),
        Directory: exports.durableObject({ storage: 'sqlite' }),
      },
    },
  }
})
