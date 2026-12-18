import test from 'node:test';
import assert from 'node:assert/strict';
import { actOnTask, startProject, workboard, workspaces } from '../src/components/worklist/atlas.mjs';

const [workshop, release] = workspaces;

test('the first workspace is clinical and the Windows release remains available', () => {
  assert.deepEqual(workspaces.map(({ name }) => name), ['Nurse onboarding', 'Windows release']);
});

function completeTask(project, state, id) {
  const active = actOnTask(project, state, id, 'start');
  return actOnTask(project, active, id, 'finish');
}

test('blocked, premature and unavailable actions leave the record and audit untouched', () => {
  const initial = startProject();
  const board = workboard(release, initial);
  assert.equal(board.next, release.check);
  assert.deepEqual(board.blockers, [release.check, 'Review the AI proposal']);
  for (const [id, action] of [
    ['deliver', 'start'], ['check', 'finish'], ['check', 'fail'], ['extra', 'start'],
    ['scope', 'start'], ['repair', 'fix'], ['missing', 'finish'],
  ]) {
    assert.equal(actOnTask(release, initial, id, action), initial);
  }
  assert.deepEqual(initial, startProject());
});

test('a failed check requires repair and a separate passing retest', () => {
  const active = actOnTask(release, startProject(), 'check', 'start');
  const failed = actOnTask(release, active, 'check', 'fail');
  assert.equal(workboard(release, failed).next, release.repair);
  assert.equal(actOnTask(release, failed, 'check', 'start'), failed);
  const fixed = actOnTask(release, failed, 'repair', 'fix');
  assert.equal(workboard(release, fixed).next, release.check);
  assert.equal(actOnTask(release, fixed, 'check', 'finish'), fixed);
  const passed = completeTask(release, fixed, 'check');
  assert.equal(workboard(release, passed).next, 'Review the AI proposal');
  assert.deepEqual(passed.log, [
    'Passed · ' + release.check, 'Started · ' + release.check,
    release.repair + ' · Ready to retest.', 'Failed · ' + release.failure, 'Started · ' + release.check,
  ]);
});

test('only accepting the proposal revises the scope and adds a delivery dependency', () => {
  const checked = completeTask(workshop, startProject(), 'check');
  const accepted = actOnTask(workshop, checked, 'scope', 'accept');
  const declined = actOnTask(workshop, checked, 'scope', 'decline');
  assert.equal(checked.scope, 'Pending');
  assert.equal(checked.log.length, 2);
  assert.equal(workboard(workshop, accepted).revision, 2);
  assert.deepEqual(workboard(workshop, accepted).blockers, [workshop.extra]);
  assert.equal(actOnTask(workshop, accepted, 'deliver', 'start'), accepted);
  assert.equal(actOnTask(workshop, accepted, 'scope', 'decline'), accepted);
  assert.equal(workboard(workshop, declined).revision, 1);
  assert.equal(actOnTask(workshop, declined, 'extra', 'start'), declined);
  for (const ready of [declined, completeTask(workshop, accepted, 'extra')]) {
    assert.equal(workboard(workshop, ready).next, workshop.deliver);
    const done = completeTask(workshop, ready, 'deliver');
    assert.equal(workboard(workshop, done).complete, true);
    assert.equal(workboard(workshop, done).next, workshop.outcome);
    assert.equal(actOnTask(workshop, done, 'deliver', 'start'), done);
  }
});

test('active work takes priority and each sample keeps its own record', () => {
  const other = startProject();
  const expanded = actOnTask(release, startProject(), 'scope', 'accept');
  const active = actOnTask(release, expanded, 'extra', 'start');
  assert.equal(workboard(release, active).next, release.extra);
  assert.equal(workboard(workshop, other).next, workshop.check);
  assert.deepEqual(other, startProject());
  assert.notEqual(other.log, active.log);
});

test('repeated failures retain the most recent 30 audit entries in reverse order', () => {
  let state = actOnTask(release, startProject(), 'scope', 'decline');
  for (let i = 0; i < 10; i++) {
    state = actOnTask(release, state, 'check', 'start');
    state = actOnTask(release, state, 'check', 'fail');
    state = actOnTask(release, state, 'repair', 'fix');
  }
  assert.equal(state.log.length, 30);
  assert.equal(state.log[0], release.repair + ' · Ready to retest.');
  assert.equal(state.log.at(-1), 'Started · ' + release.check);
});
