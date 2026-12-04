#!/usr/bin/env node
// Thin CLI over the hosted Agent Registry MCP server.
// Usage: node scripts/mcp-call.mjs <tool> '<json-args>'
// Example (read-only, safe to run any time):
//   node scripts/mcp-call.mjs network_status '{"network":"testnet"}'
//   node scripts/mcp-call.mjs contract_info '{"network":"testnet"}'
// Build tools (build_*) only RETURN sign-ready payloads — signing and
// submission always happen in the operator's own Concordium wallet.

const [tool, argsJson = "{}"] = process.argv.slice(2);
if (!tool) {
  console.error("usage: mcp-call.mjs <tool> '<json-args>'");
  process.exit(2);
}
const res = await fetch("https://agent-registry-mcp.concordium.com/mcp", {
  method: "POST",
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: { name: tool, arguments: JSON.parse(argsJson) },
  }),
});
const data = await res.json();
if (data.error) {
  console.error("MCP error:", JSON.stringify(data.error, null, 2));
  process.exit(1);
}
for (const c of data.result?.content ?? []) {
  if (c.type === "text") console.log(c.text);
}
if (data.result?.structuredContent) {
  console.log(JSON.stringify(data.result.structuredContent, null, 2));
}
