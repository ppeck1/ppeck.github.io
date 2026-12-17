import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// Refresh both files from ppeck1/mathcards dist/ together. The portfolio's
// lesson and full Atlas links use the 0.34.0 build from commit 152f3303.
const atlas = new URL('../public/demo/mathcards/', import.meta.url);

test('Math Atlas ships the reviewed offline app with its lesson and license', async () => {
  const manifest = JSON.parse(await readFile(new URL('build-manifest.json', atlas), 'utf8'));
  const app = await readFile(new URL('index.html', atlas));
  assert.equal(manifest.application_version, '0.34.0');
  assert.equal(manifest.index_sha256, '96d77a799dfe0a7b5974165f221a42a0dd01238f6a5ff556eb808364ee83a051');
  assert.equal(createHash('sha256').update(app).digest('hex'), manifest.index_sha256);
  assert.ok(app.includes('card/ratio-scale'));
  assert.ok(app.includes('Copyright (c) 2020 Ron Kok'));
});
