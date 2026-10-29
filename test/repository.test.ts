import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { plugins } from '../manifest.config.ts';
import {
  compileManifests,
  findManifestDrift,
} from '../scripts/build-manifests.ts';
import { checkOpenAIPackage } from '../scripts/package-openai.ts';

const root = fileURLToPath(new URL('..', import.meta.url));

const listFiles = (base: string, directory = base): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    expect(entry.isSymbolicLink(), `Symlink not allowed: ${path}`).toBe(false);
    return entry.isDirectory() ? listFiles(base, path) : [relative(base, path)];
  });

describe('repository', () => {
  test('generated manifests match manifest.config.ts', async () => {
    expect(findManifestDrift(root, await compileManifests())).toEqual([]);
  });

  test.each(plugins.map((plugin) => plugin.name))(
    '%s contains only its manifests and icon',
    (name) => {
      // An exact inventory keeps credentials, skills, hooks and unrelated files
      // out of what every host installs.
      expect(listFiles(join(root, 'plugins', name)).sort()).toEqual(
        [
          '.claude-plugin/plugin.json',
          '.codex-plugin/plugin.json',
          '.cursor-plugin/plugin.json',
          '.mcp.json',
          'assets/icon.png',
          'mcp.json',
          'plugin.json',
        ].sort()
      );
    }
  );

  test('the OpenAI package passes its local checks', () => {
    expect(checkOpenAIPackage(join(root, 'plugins', 'tuyo'))).toMatchObject({
      name: 'tuyo',
    });
  });

  test('every host connects to the same production endpoint', async () => {
    const files = await compileManifests();
    for (const plugin of plugins) {
      const hosted = JSON.parse(files.get(`plugins/${plugin.name}/.mcp.json`)!);
      const portable = JSON.parse(
        files.get(`plugins/${plugin.name}/mcp.json`)!
      );
      expect(hosted.mcpServers[plugin.mcp.serverName].url).toBe(plugin.mcp.url);
      expect(portable.mcpServers[plugin.mcp.serverName].url).toBe(
        plugin.mcp.url
      );
    }
  });
});
