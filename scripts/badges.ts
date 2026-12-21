#!/usr/bin/env node
/*
 * Writes the README's badges to docs/badges/ from package.json.
 *
 *   pnpm badges            # the version in package.json
 *   pnpm badges 2.1.0      # the version of the release being prepared
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MESSAGES } from '../src/shared/messages.ts';
import { Badges } from './badges/index.ts';

const root = join(import.meta.dirname, '..');
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
  version: string;
  license: string;
  'directus:extension': { host: string; sandbox?: { enabled?: boolean } };
};

const badges = new Badges();
const folder = join(root, 'docs', 'badges');
mkdirSync(folder, { recursive: true });

for (const badge of badges.of({
  version: process.argv[2] ?? manifest.version,
  license: manifest.license,
  host: manifest['directus:extension'].host,
  sandboxed: manifest['directus:extension'].sandbox?.enabled === true,
  languages: Object.keys(MESSAGES),
})) {
  writeFileSync(join(folder, `${badge.name}.svg`), badges.svg(badge));
}
