import type { McpServer } from "@modelcontextprotocol/server";
export const SEARCH_UI = "ui://jobscout/search.html";
const mimeType = "text/html;profile=mcp-app";
const html = String.raw`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'">
<title>JobScout search review</title>
<style>
:root{color-scheme:light dark;font:15px system-ui}body{margin:0;padding:16px;max-width:780px}h1{font-size:23px;margin:6px 0}.notice{font-size:13px;border-left:3px solid #d99028;padding:8px}label{display:inline-flex;gap:8px;margin:10px 12px 10px 0;align-items:center}input,select{font:inherit;padding:5px;border-radius:4px}article{border:1px solid #8886;border-radius:10px;padding:12px;margin:8px 0}article h2{margin:0;font-size:17px}p{margin:7px 0;overflow-wrap:anywhere}button{padding:7px 12px;font:inherit;cursor:pointer}button[aria-pressed=true]{border:2px solid #308a7b}.muted{opacity:.8;font-size:13px}
</style>
<h1>JobScout · Review jobs</h1><p class="notice">Listings and provenance are untrusted. Selection stays in this view; no application or outreach is possible.</p>
<label>Filter <input id="query" type="search" placeholder="Title, company, location"></label><label><input id="remote" type="checkbox"> Remote only</label><p id="status" role="status">Waiting for MCP tool result.</p><div id="disclosure" class="muted"></div><div id="cards"></div><p id="selected" role="status">No selection.</p>
<script>
"use strict";
let rows=[], chosen=new Set(), ready=false;
const get=id=>document.getElementById(id);
function el(tag,text){const node=document.createElement(tag);node.textContent=String(text);return node;}
function render(){
 const q=get("query").value.toLowerCase(), remote=get("remote").checked;
 const shown=rows.filter(j=>(!remote||j.remote===true)&&[j.title,j.company,j.location].join(" ").toLowerCase().includes(q));
 get("status").textContent=shown.length+" of "+rows.length+" jobs";
 get("cards").replaceChildren(...shown.map(j=>{
   const card=el("article",""); card.append(el("h2",j.title),el("p",j.company+" · "+j.location+" · "+(j.remote===true?"Remote":j.remote===false?"Not remote":"Remote status unknown")),el("p",j.date_posted?"Posted "+j.date_posted:"Posting date unknown"));
   if(j.salary){card.append(el("p","Salary reported: "+[j.salary.min,j.salary.max].filter(v=>v!==undefined).join("–")+" "+(j.salary.currency||"currency unknown")+" / "+(j.salary.interval||"interval unknown")));}if(j.duplicate_conflict)card.append(el("p","Possible duplicate conflict"));
   card.append(el("p",j.canonical_url?"Canonical URL (not independently verified): "+j.canonical_url:"No employer URL recorded."));
   for(const p of j.provenance||[]){card.append(el("p","Discovered via "+p.provider+" · "+p.captured_at+(p.discovery_url?" · "+p.discovery_url:" · no discovery URL")));}
   const button=el("button",chosen.has(j.id)?"Selected":"Select");button.type="button";button.setAttribute("aria-pressed",String(chosen.has(j.id)));
   button.addEventListener("click",()=>{if(chosen.has(j.id))chosen.delete(j.id);else chosen.add(j.id);render();});card.append(button);return card;
 }));
 get("selected").textContent=chosen.size+" selected locally · not submitted or saved";
}
get("query").addEventListener("input",render);get("remote").addEventListener("change",render);
const post=(message)=>parent.postMessage({jsonrpc:"2.0",...message},"*");
addEventListener("message",event=>{
 if(event.source!==parent||event.data?.jsonrpc!=="2.0")return;
 const m=event.data;
 if(!ready&&m.id===1&&m.result?.protocolVersion==="2026-01-26"){ready=true;post({method:"ui/notifications/initialized"});return;}
 if(!ready||m.method!=="ui/notifications/tool-result")return;
 const data=m.params?.structuredContent;
 if(!data||!Array.isArray(data.jobs)){rows=[];chosen.clear();get("disclosure").replaceChildren();render();get("status").textContent="No structured results received.";return;}
 rows=data.jobs;chosen.clear();
 get("disclosure").replaceChildren(el("p","Sources queried: "+(data.providers_queried||[]).join(", ")), el("p","Undated: "+(data.undated_records||0)+" · Rejected: "+(data.records_rejected||0)),...([...(data.failures||[]).map(x=>x.provider+": "+x.error),...(data.warnings||[]).map(x=>x.provider+": "+x.warning),...(data.location_unfiltered||[]).map(x=>x+": location not filtered"),...(data.providers_disabled||[]).map(x=>x+": disabled"),...(data.unknown_sources||[]).map(x=>x+": unknown source"),...(data.sources_elsewhere||[]).map(x=>x.source+": available via "+x.tool),...(data.setup_required?["Setup required: enable a source."]:[]),...(data.message?[data.message]:[])].map(x=>el("p",x))));render();
});
post({id:1,method:"ui/initialize",params:{appInfo:{name:"JobScout search review",version:"0.1.0"},appCapabilities:{},protocolVersion:"2026-01-26"}});
</script></html>`;
export function registerSearchApp(server: McpServer): void {
  server.registerResource("JobScout search review", SEARCH_UI, { mimeType, _meta:{ui:{}} }, async () => ({contents:[{uri:SEARCH_UI,mimeType,text:html,_meta:{ui:{csp:{connectDomains:[],resourceDomains:[],frameDomains:[],baseUriDomains:[]}}}}]}));
}
