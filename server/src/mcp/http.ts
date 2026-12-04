import type { Request, Response } from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createMuseumMcpServer } from './tools.js';

export async function handleMcpHttpRequest(req: Request, res: Response): Promise<void> {
  const expectedToken = process.env.MCP_AUTH_TOKEN;
  if (expectedToken) {
    const authHeader = req.headers.authorization;
    if (authHeader !== `Bearer ${expectedToken}`) {
      res.status(401).json({
        jsonrpc: '2.0',
        error: { code: -32001, message: 'Unauthorized: invalid or missing MCP Bearer token' },
        id: null
      });
      return;
    }
  }

  const server = createMuseumMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });

  res.on('close', () => {
    void transport.close();
    void server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    console.error('[MCP HTTP error]', err);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: '2.0',
        error: { code: -32603, message: 'Internal MCP server error' },
        id: null
      });
    }
  }
}

