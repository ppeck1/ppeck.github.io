// Public, fictional workspaces. No Atlas connection or live project records.
export const workspaces = [
  {
    name: 'Nurse onboarding',
    goal: 'Prepare a charting workshop that every new hire can attend.',
    check: 'Check training logins',
    question: 'Can every new hire sign in to the training environment?',
    failure: 'Two training accounts have expired.',
    repair: 'Renew expired accounts',
    source: 'Shift roster',
    evidence: 'Four night nurses cannot attend the morning workshop. They have a recording available.',
    proposal: 'Add a night session?',
    scope: 'Offer a second live workshop for the night shift.',
    extra: 'Book a night instructor',
    deliver: 'Finalize the workshop schedule',
    outcome: 'Schedule ready for new hires.',
  },
  {
    name: 'Windows release',
    goal: 'Give the pilot team a Windows build that preserves their settings.',
    check: 'Test the installer upgrade',
    question: 'Did the upgrade preserve the pilot team’s settings?',
    failure: 'The upgrade erased saved settings.',
    repair: 'Fix settings migration',
    source: 'Pilot feedback',
    evidence: 'Two testers asked how to get back to the previous version if the upgrade fails.',
    proposal: 'Require a rollback test?',
    scope: 'Verify that testers can return to the old version.',
    extra: 'Test rollback to the old build',
    deliver: 'Package the pilot build',
    outcome: 'Build packaged for the pilot team.',
  },
];

export function startProject() {
  return { check: 'Ready', repair: false, scope: 'Pending', extra: 'Ready', deliver: 'Ready', log: [] };
}

// Review is independent of verification. Only a person accepting a proposal
// changes the scope and adds a dependency to the final task.
export function workboard(project, state) {
  const expanded = state.scope === 'Accepted';
  const tasks = [];
  const blockers = [];
  if (state.repair) {
    tasks.push({ id: 'repair', title: project.repair, status: 'Ready' });
  }
  tasks.push({ id: 'check', title: project.check, status: state.repair ? 'Blocked' : state.check });
  if (state.check !== 'Done') blockers.push(state.repair ? project.repair : project.check);
  if (state.scope === 'Pending') {
    tasks.push({ id: 'scope', title: project.proposal, status: 'Decision' });
    blockers.push('Review the AI proposal');
  }
  if (expanded) {
    tasks.push({ id: 'extra', title: project.extra, status: state.extra });
    if (state.extra !== 'Done') blockers.push(project.extra);
  }
  tasks.push({ id: 'deliver', title: project.deliver, status: blockers.length ? 'Blocked' : state.deliver });
  const next = tasks.find(task => task.status === 'Active') ??
    tasks.find(task => task.status === 'Ready' || task.status === 'Decision');
  return {
    tasks,
    blockers,
    nextId: next?.id,
    next: next?.id === 'scope' ? 'Review the AI proposal' : next?.title ?? project.outcome,
    revision: expanded ? 2 : 1,
    complete: state.deliver === 'Done',
  };
}

export function actOnTask(project, state, taskId, action) {
  const task = workboard(project, state).tasks.find(item => item.id === taskId);
  if (!task || task.status === 'Blocked' || task.status === 'Done') return state;
  const record = (changes, entry) => ({
    ...state, ...changes, log: [entry, ...state.log].slice(0, 30),
  });
  if (task.id === 'scope') {
    if (action === 'accept') return record({ scope: 'Accepted' }, 'Accepted proposal · ' + project.scope);
    if (action === 'decline') return record({ scope: 'Declined' }, 'Declined proposal · Original scope retained.');
  } else if (task.id === 'repair') {
    if (action === 'fix') return record({ repair: false }, project.repair + ' · Ready to retest.');
  } else if (task.status === 'Ready' && action === 'start') {
    return record({ [taskId]: 'Active' }, 'Started · ' + task.title);
  } else if (task.status === 'Active') {
    if (taskId === 'check' && action === 'fail')
      return record({ check: 'Ready', repair: true }, 'Failed · ' + project.failure);
    if (action === 'finish')
      return record({ [taskId]: 'Done' }, (taskId === 'check' ? 'Passed' : 'Completed') + ' · ' + task.title);
  }
  return state;
}
