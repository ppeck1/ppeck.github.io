// Keep each simulation in memory. Take a snapshot only when leaving for a case or note.
type Demo = { read: () => unknown; restore: (value: unknown) => void };
const demos = new Map<string, Demo>();

export function snapshotDemos() {
  return Object.fromEntries(Array.from(demos, ([id, demo]) => [id, demo.read()]));
}

export function restoreDemos(saved: Record<string, unknown> = {}) {
  for (const [id, value] of Object.entries(saved)) demos.get(id)?.restore(value);
}

export function mountDemo<State>(
  id: string,
  initial: State,
  wire: (
    root: HTMLElement,
    getState: () => State,
    update: (next: State) => void,
  ) => (state: State) => void,
) {
  const root = document.getElementById(id);
  if (!root) return;
  const article = root.closest<HTMLElement>('[data-project-key]')!;
  const reset = article.querySelector<HTMLButtonElement>('[data-reset]')!;
  let state = structuredClone(initial);
  function update(next: State) {
    state = next;
    render(state);
  }
  const render = wire(root, () => state, update);
  render(state);
  demos.set(id, { read: () => state, restore: value => update(value as State) });
  reset.addEventListener('click', () => update(structuredClone(initial)));
  article.querySelector<HTMLElement>('[data-description]')!.hidden = true;
  root.hidden = reset.hidden = false;
}
