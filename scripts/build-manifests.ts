import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { format } from 'prettier';
import { catalog, plugins, type PluginDefinition } from '../manifest.config.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const json = (value: unknown): string => JSON.stringify(value);

// The portable Agent Plugins manifest doubles as the OpenAI directory package,
// so it carries the listing, review cases and publication settings.
const portableManifest = (plugin: PluginDefinition) => ({
  $schema: 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
  name: plugin.name,
  version: plugin.version,
  description: plugin.description,
  author: catalog.author,
  homepage: plugin.homepage,
  keywords: plugin.keywords,
  extensions: {
    'com.openai': {
      interface: {
        displayName: plugin.displayName,
        shortDescription: plugin.openai.interface.shortDescription,
        longDescription: plugin.openai.interface.longDescription,
        developerName: catalog.author.name,
        category: plugin.category,
        websiteURL: plugin.openai.interface.websiteURL,
        supportURL: plugin.openai.interface.supportURL,
        privacyPolicyURL: plugin.openai.interface.privacyPolicyURL,
        termsOfServiceURL: plugin.openai.interface.termsOfServiceURL,
        defaultPrompt: plugin.openai.interface.defaultPrompt,
        logo: `./assets/${plugin.icon}`,
        composerIcon: `./assets/${plugin.icon}`,
      },
      review: plugin.openai.review,
      publication: plugin.openai.publication,
    },
  },
});

export const compileManifests = async (): Promise<
  ReadonlyMap<string, string>
> => {
  const files = new Map<string, string>();

  files.set(
    '.agents/plugins/marketplace.json',
    json({
      name: catalog.name,
      interface: { displayName: catalog.displayName },
      plugins: plugins.map((plugin) => ({
        name: plugin.name,
        source: { source: 'local', path: `./plugins/${plugin.name}` },
        policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
        category: plugin.category,
      })),
    })
  );

  files.set(
    '.claude-plugin/marketplace.json',
    json({
      name: catalog.name,
      metadata: {
        description: `${catalog.displayName} Claude Code plugin marketplace.`,
      },
      owner: { name: catalog.author.name, email: catalog.author.email },
      plugins: plugins.map((plugin) => ({
        name: plugin.name,
        description: plugin.description,
        source: `./plugins/${plugin.name}`,
        category: plugin.claudeCategory,
        homepage: plugin.homepage,
      })),
    })
  );

  files.set(
    '.cursor-plugin/marketplace.json',
    json({
      name: catalog.name,
      owner: { name: catalog.author.name },
      metadata: { description: catalog.description },
      plugins: plugins.map((plugin) => ({
        name: plugin.name,
        source: `plugins/${plugin.name}`,
        description: plugin.description,
        category: plugin.category,
        tags: plugin.keywords,
      })),
    })
  );

  for (const plugin of plugins) {
    const pluginRoot = `plugins/${plugin.name}`;
    const { openai } = plugin;

    files.set(`${pluginRoot}/plugin.json`, json(portableManifest(plugin)));

    const server = { type: 'streamable-http', url: plugin.mcp.url };
    const mcpSchema = 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json';
    files.set(
      `${pluginRoot}/mcp.json`,
      json({
        $schema: mcpSchema,
        mcpServers: { [plugin.mcp.serverName]: server },
      })
    );
    // The submission portal accepts per-server OAuth metadata. Repository
    // clients validate the portable schema and skip servers with that field.
    files.set(
      `listings/openai/${plugin.name}/mcp.json`,
      json({
        $schema: mcpSchema,
        mcpServers: {
          [plugin.mcp.serverName]: {
            ...server,
            extensions: { 'com.openai': { auth: plugin.mcp.openaiAuth } },
          },
        },
      })
    );

    files.set(
      `${pluginRoot}/.mcp.json`,
      json({
        mcpServers: {
          [plugin.mcp.serverName]: { type: 'http', url: plugin.mcp.url },
        },
      })
    );

    files.set(
      `${pluginRoot}/.codex-plugin/plugin.json`,
      json({
        name: plugin.name,
        version: plugin.version,
        description: plugin.description,
        homepage: plugin.homepage,
        repository: catalog.repository,
        license: catalog.license,
        keywords: plugin.keywords,
        author: catalog.author,
        mcpServers: './.mcp.json',
        interface: {
          displayName: plugin.displayName,
          shortDescription: openai.interface.shortDescription,
          longDescription: openai.interface.longDescription,
          developerName: catalog.author.name,
          category: plugin.category,
          capabilities: plugin.capabilities,
          websiteURL: openai.interface.websiteURL,
          privacyPolicyURL: openai.interface.privacyPolicyURL,
          termsOfServiceURL: openai.interface.termsOfServiceURL,
          defaultPrompt: openai.interface.defaultPrompt,
          composerIcon: `./assets/${plugin.icon}`,
          logo: `./assets/${plugin.icon}`,
        },
      })
    );

    files.set(
      `${pluginRoot}/.claude-plugin/plugin.json`,
      json({
        $schema:
          'https://json.schemastore.org/claude-code-plugin-manifest.json',
        name: plugin.name,
        displayName: plugin.displayName,
        version: plugin.version,
        description: plugin.description,
        author: { name: catalog.author.name, email: catalog.author.email },
        homepage: plugin.homepage,
        repository: catalog.repository,
        license: catalog.license,
        keywords: plugin.keywords,
        mcpServers: './.mcp.json',
      })
    );

    files.set(
      `${pluginRoot}/.cursor-plugin/plugin.json`,
      json({
        name: plugin.name,
        displayName: plugin.displayName,
        version: plugin.version,
        description: plugin.description,
        author: { name: catalog.author.name },
        homepage: plugin.homepage,
        repository: catalog.repository,
        license: catalog.license,
        logo: `./assets/${plugin.icon}`,
        keywords: plugin.keywords,
        // Grok Bot installs Cursor plugins and fails to sign in unless the
        // server file is named mcp.json. Cursor reads the portable file as is.
        mcpServers: './mcp.json',
      })
    );
  }

  // Match the repository's Prettier style so `pnpm format` never rewrites them.
  for (const [filename, content] of files)
    files.set(filename, await format(content, { filepath: filename }));
  return files;
};

const childDirectories = (directory: string): string[] =>
  existsSync(directory)
    ? readdirSync(directory, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : [];

const generatedManifestCandidates = (directory: string): string[] =>
  [
    '.agents/plugins/marketplace.json',
    '.claude-plugin/marketplace.json',
    '.cursor-plugin/marketplace.json',
    ...childDirectories(join(directory, 'listings/openai')).map(
      (name) => `listings/openai/${name}/mcp.json`
    ),
    ...childDirectories(join(directory, 'plugins')).flatMap((name) => [
      `plugins/${name}/plugin.json`,
      `plugins/${name}/mcp.json`,
      `plugins/${name}/.mcp.json`,
      `plugins/${name}/.codex-plugin/plugin.json`,
      `plugins/${name}/.claude-plugin/plugin.json`,
      `plugins/${name}/.cursor-plugin/plugin.json`,
    ]),
  ]
    .filter((filename) => existsSync(join(directory, filename)))
    .sort();

const findUnexpectedManifests = (
  directory: string,
  files: ReadonlyMap<string, string>
): string[] =>
  generatedManifestCandidates(directory).filter(
    (filename) => !files.has(filename)
  );

export const findManifestDrift = (
  directory: string,
  files: ReadonlyMap<string, string>
): string[] => [
  ...[...files].flatMap(([filename, expected]) => {
    const path = join(directory, filename);
    if (!existsSync(path)) return [`${filename}: missing`];
    return readFileSync(path, 'utf8') === expected
      ? []
      : [`${filename}: out of date`];
  }),
  ...findUnexpectedManifests(directory, files).map(
    (filename) => `${filename}: unexpected`
  ),
];

export const writeManifests = (
  directory: string,
  files: ReadonlyMap<string, string>
): void => {
  for (const filename of findUnexpectedManifests(directory, files))
    rmSync(join(directory, filename));
  for (const [filename, content] of files) {
    const path = join(directory, filename);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
};

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const files = await compileManifests();
  if (process.argv.includes('--check')) {
    const drift = findManifestDrift(root, files);
    if (drift.length > 0) {
      console.error(
        [
          'Generated manifests are stale. Run `pnpm build`.',
          ...drift.map((line) => `- ${line}`),
        ].join('\n')
      );
      process.exitCode = 1;
    } else {
      console.log(`Verified ${files.size} generated manifests`);
    }
  } else {
    writeManifests(root, files);
    console.log(`Built ${files.size} manifests from manifest.config.ts`);
  }
}
