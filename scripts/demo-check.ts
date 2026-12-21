#!/usr/bin/env node
/*
 * Checks the bake in docker/demo/build/ before it goes into the images: the
 * uploads have to be exactly the files the baked database points to.
 *
 *   pnpm demo:check        # fails naming what does not match; prints the bake's id
 *   pnpm demo:check --id   # only the id, for the images' build argument
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BakeCheck } from './demo/bake-check.ts';

const build = join(import.meta.dirname, '..', 'docker', 'demo', 'build');
const manifest = join(build, 'photos.manifest');
const uploads = join(build, 'uploads');

if (!existsSync(manifest) || !existsSync(uploads) || !existsSync(join(build, 'pgdata'))) {
  console.error(`No complete bake in ${build}. Run "pnpm demo:bake".`);
  process.exit(1);
}

const expected = readFileSync(manifest, 'utf8')
  .split('\n')
  .map((line) => line.trim())
  .filter(Boolean);
const check = new BakeCheck();
const comparison = check.compare(expected, readdirSync(uploads));

if (!check.passes(comparison) || expected.length === 0) {
  console.error(check.report(comparison) || 'The baked database points to no file.');
  process.exit(1);
}

const id = check.idOf(expected);
console.log(process.argv.includes('--id') ? id : `Bake ${id}: ${expected.length} files match.`);
