import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..');
/** `npm pack` takes a second on an idle machine and many on a busy one. */
const PACK_TIMEOUT_MS = 60_000;
const NAME = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).name as string;

/**
 * The package as npm publishes it, installed as a dependency of a project: how
 * a Directus image that adds it with `pnpm add` sees it.
 */
describe('the packed package, installed as a dependency', () => {
  let project: string;
  let fromProject: NodeJS.Require;

  beforeAll(() => {
    project = mkdtempSync(join(tmpdir(), 'mapgrid-packed-'));
    const installed = join(project, 'node_modules', NAME);
    mkdirSync(installed, { recursive: true });
    const [tarball] = JSON.parse(
      execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', project], {
        cwd: ROOT,
        encoding: 'utf8',
      })
    ) as { filename: string }[];
    execFileSync('tar', [
      '-xzf',
      join(project, tarball?.filename ?? ''),
      '--strip-components=1',
      '-C',
      installed,
    ]);
    fromProject = createRequire(join(project, 'package.json'));
  }, PACK_TIMEOUT_MS);

  afterAll(() => {
    rmSync(project, { recursive: true, force: true });
  });

  it('lets Directus find it: the manifest resolves by the package name', () => {
    // Directus discovers dependency extensions with require.resolve('<name>/package.json')
    const manifest = fromProject.resolve(`${NAME}/package.json`);

    expect(JSON.parse(readFileSync(manifest, 'utf8'))['directus:extension'].type).toBe('layout');
  });

  it('keeps the contract its consumers import', () => {
    expect(fromProject.resolve(`${NAME}/contract`)).toMatch(/src\/contract\/index\.ts$/);
  });
});
