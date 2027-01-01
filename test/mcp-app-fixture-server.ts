import { readFileSync } from "node:fs";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { normalizeJob } from "../src/core.js";
import { ProviderRegistry } from "../src/registry.js";
import { createJobScoutServer } from "../src/server.js";
import "./network-guard.js";
import type { JobProvider } from "../src/types.js";

const uri = "ui://jobscout/fixture-search.html";
const mimeType = "text/html;profile=mcp-app";
const captured_at = "2026-12-31T12:00:00.000Z";
const jobs = [
  normalizeJob({title:"AI Platform Engineer",company:"Fictional Northstar",location:"Remote",remote:true,tags:["AI"],date_posted:"2026-12-30",provenance:[{provider:"fixture-board",discovery_url:"https://board.example.invalid/1",captured_at}]}),
  normalizeJob({title:"Product Designer",company:"Fictional Atlas",location:"Hybrid",remote:false,tags:["Design"],canonical_url:"https://atlas.example.invalid/jobs/2",provenance:[{provider:"fixture-board",discovery_url:"https://board.example.invalid/2",captured_at}]}),
  normalizeJob({title:"<img src=x onerror=alert(1)> Analyst",company:"Fictional Harbour",location:"Remote",remote:true,tags:["Operations"],provenance:[{provider:"fixture-board",captured_at}]}),
];
const provider: JobProvider = {
  status: () => ({id:"fixture-board",label:"Fictional job board",enabled:true,authentication:"none",notes:"Synthetic records only"}),
  search: async () => ({jobs,records_rejected:0}),
};
const server = createJobScoutServer(new ProviderRegistry([provider]), {searchUiResourceUri:uri});
server.registerResource("JobScout search fixture",uri,{mimeType,_meta:{ui:{}}},async () => ({
  contents:[{uri,mimeType,text:readFileSync(new URL("../../test/fixtures/mcp-app.html",import.meta.url),"utf8"),_meta:{ui:{csp:{connectDomains:[],resourceDomains:[],frameDomains:[],baseUriDomains:[]}}}}],
}));
await server.connect(new StdioServerTransport(process.stdin,process.stdout));
