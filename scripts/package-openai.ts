import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { lstatSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import process from 'node:process';

const root = fileURLToPath(new URL('..', import.meta.url));
const openAIListings = join(root, 'listings/openai');
// The OpenAI package contains exactly these files. The plugin directory also
// holds the other hosts' manifests, which must not reach the OpenAI upload.
export const packageFiles = [
  'assets/icon.png',
  'mcp.json',
  'plugin.json',
  'skills/check-my-money/SKILL.md',
  'skills/pay-someone/SKILL.md',
  'skills/move-my-money/SKILL.md',
  'skills/buy-something/SKILL.md',
  'skills/give-agent-pod-access/SKILL.md',
  'skills/get-paid/SKILL.md',
];

const packageSource = (source: string, file: string) =>
  file === 'mcp.json' ? join(openAIListings, 'tuyo', file) : join(source, file);

const boundedText = (value: unknown, max: number, label: string) => {
  assert(typeof value === 'string' && value.trim(), `${label} is required`);
  assert(value.length <= max, `${label} exceeds ${max} characters`);
};
const httpsUrl = (value: unknown, label: string) => {
  boundedText(value, 1024, label);
  const url = new URL(value as string);
  assert.equal(url.protocol, 'https:', `${label} must use HTTPS`);
  assert(!url.username && !url.password, `${label} must not embed credentials`);
  assert(!url.hostname.endsWith('.example.com'), `${label} is a placeholder`);
  assert(url.hostname !== 'example.com', `${label} is a placeholder`);
};

// Checks listing limits, required review fields, OAuth settings and the icon.
// They do not verify remote links, live behavior or OpenAI approval.
export const checkOpenAIPackage = (source: string) => {
  const readJson = (name: string) =>
    JSON.parse(readFileSync(packageSource(source, name), 'utf8'));
  const manifest = readJson('plugin.json');
  const mcp = readJson('mcp.json');
  const openai = manifest.extensions?.['com.openai'];
  const listing = openai?.interface;
  const review = openai?.review;
  const publication = openai?.publication;

  assert.equal(manifest.name, 'tuyo');
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.equal(
    manifest.$schema,
    'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json'
  );
  assert.equal(manifest.author?.name, 'Tuyo Inc.');
  for (const [key, max] of Object.entries({
    displayName: 30,
    shortDescription: 30,
    longDescription: 4000,
    developerName: 80,
    category: 80,
  }))
    boundedText(listing?.[key], max, key);
  for (const key of [
    'websiteURL',
    'supportURL',
    'privacyPolicyURL',
    'termsOfServiceURL',
  ])
    httpsUrl(listing[key], key);

  const prompts: unknown[] = listing.defaultPrompt;
  assert(Array.isArray(prompts) && prompts.length >= 1 && prompts.length <= 3);
  for (const prompt of prompts) {
    boundedText(prompt, 128, 'defaultPrompt');
    assert(
      !/[\r\n@]/.test(prompt as string),
      'Starter prompts must be single-line without @mentions'
    );
  }
  assert.equal(
    new Set(prompts.map((p) => (p as string).trim().replace(/\s+/g, ' '))).size,
    prompts.length
  );
  assert.equal(listing.logo, './assets/icon.png');
  assert.equal(listing.composerIcon, './assets/icon.png');
  const icon = readFileSync(join(source, 'assets/icon.png'));
  assert.equal(icon.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(
    icon.readUInt32BE(16),
    icon.readUInt32BE(20),
    'Icon must be square'
  );
  assert(icon.readUInt32BE(16) >= 256 && icon.readUInt32BE(16) <= 4096);
  assert(icon.length <= 5 * 1024 * 1024);

  assert.equal(
    mcp.$schema,
    'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json'
  );
  const clientId =
    mcp.mcpServers?.tuyo?.extensions?.['com.openai']?.auth?.client?.clientId;
  boundedText(clientId, 36, 'OAuth client ID');
  assert.match(
    clientId,
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  );
  // OpenAI documents this per-server auth extension, which the published generic
  // Agent Plugins 1.0 MCP schema does not yet recognize. Check its exact shape here.
  assert.deepEqual(mcp.mcpServers, {
    tuyo: {
      type: 'streamable-http',
      url: 'https://mcp.tuyo.com/mcp',
      extensions: {
        'com.openai': {
          auth: {
            type: 'oauth',
            client: {
              mode: 'provided',
              clientId,
              tokenEndpointAuthMethod: 'client_secret_post',
            },
            baseScopes: ['account:read'],
          },
        },
      },
    },
  });
  for (const key of ['apps', 'hooks', 'mcpServers', 'skills', 'interface'])
    assert(!(key in manifest), `Unexpected portable manifest field: ${key}`);
  assert(!('apps' in openai) && !('hooks' in openai));
  for (const file of packageFiles)
    assert(
      lstatSync(packageSource(source, file)).isFile(),
      `Package file must be a regular file: ${file}`
    );

  assert.equal(review.test_cases.positive.length, 5);
  assert.equal(review.test_cases.negative.length, 3);
  for (const kind of ['positive', 'negative'] as const)
    for (const test of review.test_cases[kind]) {
      boundedText(test.description, 4000, 'Case description');
      boundedText(test.prompt, 4000, 'Case prompt');
      if (kind === 'positive') {
        boundedText(test.tools_triggered, 4000, 'Expected tools');
        boundedText(test.expected_behavior, 4000, 'Expected behavior');
      }
    }
  assert.equal(typeof review.commerce, 'boolean');
  boundedText(review.commerce_description, 4000, 'Commerce description');
  boundedText(publication.release_notes, 4000, 'Release notes');
  assert(Array.isArray(publication.countries));
  assert(
    publication.countries.every((country: unknown) =>
      /^[A-Z]{2}$/.test(country as string)
    )
  );
  assert.equal(
    new Set(publication.countries).size,
    publication.countries.length
  );
  if (review.demo_recording_url !== undefined)
    httpsUrl(review.demo_recording_url, 'Demo recording');

  return manifest as { name: string; version: string };
};

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = new Set(process.argv.slice(2).filter((arg) => arg !== '--'));
  assert(
    [...args].every((arg) => arg === '--check'),
    'Usage: pnpm package:openai [--check]'
  );
  const source = join(root, 'plugins', 'tuyo');
  const manifest = checkOpenAIPackage(source);
  process.stdout.write(
    `Local package checks passed for ${manifest.name} ${manifest.version}.\n`
  );
  if (!args.has('--check')) {
    const output = join(root, 'build', 'openai');
    mkdirSync(output, { recursive: true });
    const archive = join(output, `tuyo-${manifest.version}.zip`);
    rmSync(archive, { force: true });
    const entries = packageFiles.map((file) => `tuyo/${file}`);
    const sharedEntries = entries.filter((entry) => entry !== 'tuyo/mcp.json');
    execFileSync('zip', ['-X', '-q', archive, ...sharedEntries], {
      cwd: dirname(source),
    });
    execFileSync('zip', ['-X', '-q', archive, 'tuyo/mcp.json'], {
      cwd: openAIListings,
    });
    const archived = execFileSync('unzip', ['-Z1', archive], {
      encoding: 'utf8',
    })
      .trim()
      .split('\n');
    assert.deepEqual(archived.sort(), [...entries].sort());
    for (const file of packageFiles)
      assert.deepEqual(
        execFileSync('unzip', ['-p', archive, `tuyo/${file}`]),
        readFileSync(packageSource(source, file)),
        `Archive differs from source: ${file}`
      );
    process.stdout.write(`Built and inspected ${archive}\n`);
  }
}
