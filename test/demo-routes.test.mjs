import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stat } from 'node:fs/promises';
import { demoRoute, demoName, directoryDemo } from '../src/lib/demo-routes.mjs';

test('directory entries go straight to their activity without redirecting authored deep links', () => {
  assert.equal(directoryDemo('/demo/smartphrase-builder/'), '/demo/smartphrase-builder/?example=follow-up');
  assert.equal(directoryDemo('/demo/preflight-review/'), '/demo/preflight-review/#emr');
  assert.equal(directoryDemo('/demo/preflight-review/#leo'), '/demo/preflight-review/#leo');
  assert.equal(directoryDemo('https://ppeck.me/mathcards/?v=0.34.0&build=152f3303'),
    '/demo/mathcards/index.html?v=0.34.0&build=152f3303#card/population-sample');
  assert.equal(directoryDemo('/demo/productivity-methods-atlas/'), '/demo/productivity-methods-atlas/#playground-value-stream-lean');
  assert.equal(directoryDemo('https://github.com/ppeck1/project-atlas/releases'), undefined);
  assert.equal(directoryDemo('https://bigpeckturestudio.com/'), 'https://bigpeckturestudio.com/');
});

test('local demos keep their entry point, query and fragment in the desktop', async () => {
  for (const path of [
    '/demo/preflight-review/#leo', '/demo/preflight-review/#import', '/demo/preflight-review/#queue',
    '/demo/smartphrase-builder/', '/demo/code-language-library/', '/demo/gardening-field-guide/',
    '/demo/map-marker-studio/', '/demo/philosophy-atlas/', '/demo/trade-craft-card-library/',
    '/demo/productivity-methods-atlas/#playground-value-stream-lean',
  ]) {
    for (const href of [path, 'https://ppeck.me' + path]) {
      const route = demoRoute(href);
      assert.equal(route.url, path);
      assert.ok(demoName(route.slug));
      const base = route.url.split('#')[0];
      assert.ok((await stat('public' + base + 'index.html')).isFile());
    }
  }
  for (const suffix of ['?v=0.34.0&build=152f3303','#card/ratio-scale']) {
    const route = demoRoute('https://ppeck.me/mathcards/' + suffix);
    assert.equal(route.url, '/demo/mathcards/index.html' + suffix);
    assert.equal(route.slug, 'mathematical-expression-atlas');
  }
});

test('the remote photo demo stays on its exact origin and other destinations pass through', () => {
  const href = 'https://bigpeckturestudio.com/field-notes/exposure-triangle-iso-shutter-speed-aperture';
  assert.equal(demoRoute(href).url, href);
  for (const url of ['https://github.com/ppeck1/project-atlas/releases/tag/v1.4.2',
    'https://ppeck.me', '/#summary', '/assets/resume.pdf', '/demo/unknown/', '/demo/../projects/',
    'https://bigpeckturestudio.com.example.org/', '//other.example/demo/map-marker-studio/',
    'https://other.example/demo/map-marker-studio/', 'javascript:void(0)', null])
    assert.equal(demoRoute(url), null, url);
});
