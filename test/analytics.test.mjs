import test from 'node:test';
import assert from 'node:assert/strict';
import { analyticsEnabled, publicPage, portfolioAction, sectionName } from '../src/lib/analytics.mjs';

test('GA4 requires the portfolio host, a configured stream and explicit opt-in', () => {
  const id = 'G-TEST000000';
  const host = 'https://ppeck.me';
  assert.ok(analyticsEnabled(id, host, 'yes', false));
  for (const consent of [null, undefined, 'no', '']) assert.ok(!analyticsEnabled(id, host, consent, false));
  for (const origin of ['http://127.0.0.1:4325', 'https://ppeck.me.example.org', 'http://ppeck.me'])
    assert.ok(!analyticsEnabled(id, origin, 'yes', false));
  assert.ok(!analyticsEnabled('', host, 'yes', false));
  assert.ok(!analyticsEnabled(id, host, 'yes', true));
});

test('portfolio analytics use fixed action names and omit free text, addresses and URL parameters', () => {
  assert.equal(publicPage('https://ppeck.me/?search=private#more'), 'https://ppeck.me/');
  assert.equal(portfolioAction('/assets/resume.pdf?v=123', true), 'resume_download');
  assert.equal(portfolioAction('/assets/resume.pdf?v=123', false), 'resume_open');
  assert.equal(portfolioAction('mailto:sample@example.org'), 'contact_email');
  assert.equal(portfolioAction('/demo/preflight-review/#leo'), undefined);
  assert.equal(sectionName('projects', 'project-preflight-review'), undefined);
  assert.equal(sectionName('summary', 'summary'), 'summary');
  assert.equal(sectionName('someone@example.org', ''), undefined);
});
