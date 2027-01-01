import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { searchResultSchema } from "../dist/src/types.js";

const uri="ui://jobscout/search.html";
const client=new Client({name:"jobscout-fixture-harness",version:"0.1.0"});
try {
  await client.connect(new StdioClientTransport({command:process.execPath,args:[fileURLToPath(new URL("../dist/test/mcp-app-fixture-server.js",import.meta.url))]}));
  const tools=await client.listTools();
  assert.equal(tools.tools.find(t=>t.name==="jobscout_search_jobs")._meta.ui.resourceUri,uri);
  const resources=await client.listResources();
  assert(resources.resources.some(r=>r.uri===uri));
  const result=await client.callTool({name:"jobscout_search_jobs",arguments:{query:"fixture",limit:10,include_descriptions:false}});
  assert(!result.isError);
  const data=searchResultSchema.parse(result.structuredContent);
  assert.equal(data.jobs.length,3);
  assert(data.jobs.every(j=>j.provenance.length));
  const resource=await client.readResource({uri});
  const html=resource.contents[0].text;
  assert.equal(resource.contents[0].mimeType,"text/html;profile=mcp-app");
  assert.deepEqual(resource.contents[0]._meta.ui.csp.connectDomains,[]);
  console.log("MCP stdio metadata, resource, schema and provenance passed.");
  if(process.env.JOBSCOUT_TEST_PLAYWRIGHT && process.env.JOBSCOUT_TEST_CHROME){
    const require=createRequire(import.meta.url);
    const {chromium}=require(process.env.JOBSCOUT_TEST_PLAYWRIGHT);
    const browser=await chromium.launch({executablePath:process.env.JOBSCOUT_TEST_CHROME,headless:true});
    try{
      const page=await browser.newPage({viewport:{width:375,height:900}});
      let network=0;
      await page.route("**/*",route=>{network++;return route.abort();});
      await page.route("https://fixture.invalid/",route=>route.fulfill({contentType:"text/html",body:"<iframe sandbox='allow-scripts' title='JobScout fixture' style='width:100%;height:800px;border:0'></iframe>"}));
      await page.goto("https://fixture.invalid/");
      await page.evaluate(({html,result})=>{
        const iframe=globalThis.document.querySelector("iframe");
        globalThis.addEventListener("message",e=>{
          if(e.source!==iframe.contentWindow)return;
          if(e.data.method==="ui/initialize")iframe.contentWindow.postMessage({jsonrpc:"2.0",id:e.data.id,result:{protocolVersion:"2026-01-26",hostInfo:{name:"fixture host",version:"0.1"},hostCapabilities:{},hostContext:{}}},"*");
          if(e.data.method==="ui/notifications/initialized")iframe.contentWindow.postMessage({jsonrpc:"2.0",method:"ui/notifications/tool-result",params:result},"*");
        });
        iframe.srcdoc=html;
      },{html,result});
      const frame=page.frameLocator("iframe");
      await frame.getByText("3 of 3 jobs").waitFor();
      assert.equal(await frame.locator("article").count(),3);
      assert.equal(await frame.locator("article img").count(),0);
      await frame.getByLabel("Remote only").check();
      await frame.getByText("2 of 3 jobs").waitFor();
      assert.equal(await frame.locator("article").count(),2);
      await frame.getByLabel("Filter").fill("northstar");
      assert.equal(await frame.locator("article").count(),1);
      await frame.getByRole("button",{name:"Select",exact:true}).click();
      await frame.getByText("1 selected locally").waitFor();
      await frame.getByRole("button",{name:"Selected",exact:true}).press("Enter");
      await frame.getByText("0 selected locally").waitFor();
      await page.setViewportSize({width:1280,height:900});
      await frame.getByLabel("Filter").fill("");
      await frame.getByText("2 of 3 jobs").waitFor();
      assert.equal(await frame.locator("article").count(),2);
      assert.equal(network,0);
      console.log("Sandbox iframe handshake, 375px mouse and keyboard selection, filter, injection and zero network passed.");
    }finally{await browser.close();}
  }
}finally{await client.close();}
