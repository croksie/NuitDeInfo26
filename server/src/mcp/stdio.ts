import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createMuseumMcpServer } from './tools.js';

async function main(): Promise<void> {
  const server = createMuseumMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('[MCP stdio] Musée des réussites de l’Humanité (2006–2046) prêt.');
}

main().catch((err) => {
  console.error('[MCP stdio fatal]', err);
  process.exit(1);
});

