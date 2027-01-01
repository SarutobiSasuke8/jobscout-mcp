# Experimental MCP Apps review

Set JOBSCOUT_ENABLE_MCP_APPS=true for the local stdio or HTTP entrypoint. This exposes a sandboxed UI resource on both existing search tools, with the original tool names, provider registry and permission boundaries. It does not enable any provider. Text-only consumers continue to receive the same existing structured and text results. No credentials, storage, outreach, extra server calls or new network permissions are introduced.

Validation uses a synthetic offline provider behind the actual server and the existing network guard. Build and test:

    npm ci --ignore-scripts
    npm run check
    node scripts/mcp-app-fixture-smoke.mjs

The smoke script uses the MCP client in the locked dev dependency graph, launching the actual fixture stdio entry. It checks tools/list metadata, resources/list and resources/read MIME and CSP, calls the real search tool and validates structured results against JobScout's existing schema. Optional browser testing: set JOBSCOUT_TEST_PLAYWRIGHT to the absolute path of an installed Playwright Node module and JOBSCOUT_TEST_CHROME to a compatible Chromium headless shell executable. The harness emulates the MCP Apps host handshake in a sandboxed iframe with all network requests intercepted. Mouse and keyboard search, remote filter, local selection, untrusted text and zero network are tested at 375px and 1280px. A real opted-in public We Work Remotely search was also checked via the actual stdio entrypoint (three normalized records, provenance present, no provider failures). Native production host embedding and touch remain acceptance gates.

This is an experimental client-facing integration, not a hosted app, store submission or verified employer service. The view renders canonical URLs and discovery provenance as plain text; it does not mark aggregator URLs as verified employer routes. Selection is local UI state only and disappears on a new result. No job applications are possible. Existing hosting and submission blockers remain separate.
