# Private MCP Apps fixture proof

Base: JobScout main 4423f5ef3dd8664705311c2fdf87ba7e4e770acc. This is a local review candidate, not deployment-ready. No real jobs or credentials are used. The existing public server, gateway and API permission configuration are unchanged by default. Only the fixture entry point passes an optional UI resource URI. It uses the actual search tool, provider registry and normalized job schema, with a synthetic provider and the existing network guard.

Run with Node 22.13+:

    npm ci --ignore-scripts
    npm run check
    node scripts/mcp-app-fixture-smoke.mjs

The smoke script uses the MCP client already present in the locked dev dependency graph, launching the actual fixture stdio entry. It checks tools/list metadata, resources/list and resources/read MIME and CSP, calls jobscout_search_jobs, and validates structured results against JobScout's existing schema. For the optional browser proof, set JOBSCOUT_TEST_PLAYWRIGHT to the absolute path of an existing Playwright Node module and JOBSCOUT_TEST_CHROME to a compatible installed browser executable. The harness emulates the MCP Apps host handshake in a sandboxed iframe with all network requests intercepted. No real host integration is claimed.

The fixture uses the MCP Apps SEP-1865 ui:// resource and text/html;profile=mcp-app, JSON-RPC ui/initialize and tool-result notification, and no outbound actions. The host can render the ordinary text result unchanged. Cards show source provenance, dates, and explicitly distinguish unknown dates and recorded canonical URLs from verified employer routes. Selection is local UI state only; no storage or submission. Keyboard selection, mouse remote filter and mouse selection are covered at narrow viewport using Playwright Chromium headless shell. Installed Chrome/Edge had cross-origin test-harness pointer issues; native host embedding and touch remain acceptance gates. Existing publication blockers from check:plugin remain untouched. Existing npm audit warnings require separate review.

Next: validate capability negotiation and supported host embedding with an official Apps SDK harness; integrate only after reviewing source disclosure coverage, gateway access and keyboard/touch interaction. Do not publish this synthetic review app.
