import { describe, expect, test } from 'vitest';
import { plugins } from '../manifest.config.ts';

// Production requires OAuth, so these checks stop at the unauthenticated
// discovery that every host relies on before the user signs in.
describe.each(plugins.map((plugin) => [plugin.name, plugin.mcp] as const))(
  '%s production MCP endpoint',
  (_name, mcp) => {
    const resource = new URL(mcp.url);
    const metadataUrl = new URL(
      `/.well-known/oauth-protected-resource${resource.pathname}`,
      resource
    );

    test('advertises its protected resource metadata', async () => {
      const response = await fetch(metadataUrl);
      expect(response.status).toBe(200);
      const metadata = (await response.json()) as {
        resource: string;
        scopes_supported: string[];
        authorization_servers: string[];
      };
      expect(metadata.resource).toBe(mcp.url);
      expect(metadata.scopes_supported).toEqual(
        expect.arrayContaining([...mcp.openaiAuth.baseScopes])
      );
      expect(metadata.authorization_servers.length).toBeGreaterThan(0);
    });

    test('challenges unauthenticated requests', async () => {
      const response = await fetch(mcp.url, {
        method: 'POST',
        headers: {
          Accept: 'application/json, text/event-stream',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'initialize',
          params: {
            protocolVersion: '2025-06-18',
            capabilities: {},
            clientInfo: { name: 'tuyo-plugin-smoke', version: '0.1.0' },
          },
        }),
      });
      expect(response.status).toBe(401);
      expect(response.headers.get('www-authenticate')).toContain(
        metadataUrl.href
      );
    });
  }
);
