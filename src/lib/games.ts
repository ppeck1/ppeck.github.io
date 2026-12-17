import { getCollection } from 'astro:content';

// Only reviewed browser releases belong here. The project case also has to be public.
const releases = [
  {
    slug: 'dibs', name: 'Dibs!', genre: 'Musical dots and boxes',
    intro: 'Tap between two dots to draw a line. Close a box to play the next note and take another turn.',
    tip: 'Choose Bot for Player 2 to play solo, or share the board with up to four players.',
    controls: 'Mouse or touch', duration: '0:28', trailer: 'Gameplay trailer',
    cover: 'poster.svg',
  },
  {
    slug: 'pigeon-eviction', name: 'Pigeon Eviction', genre: 'Last bird loses',
    intro: 'Fifteen pigeons sit on five wires. Play against three different opponents or take turns with a friend.',
    tip: 'Pick any birds on a single wire, then press Shoo. Leave the last pigeon for your opponent.',
    controls: 'Mouse, touch or keyboard', duration: '0:50', trailer: 'Launch trailer',
    cover: 'poster.jpg', captions: true,
  },
  {
    slug: 'coheronia', name: 'Coheronia', genre: 'Settlement survival',
    intro: 'Dig for ore, raise a roof and keep the torchlight burning through the first night.',
    tip: 'Choose Quick Play. Move with A and D, jump with Space and press Esc to pause.',
    controls: 'Keyboard, mouse and WebGL 2', duration: '0:33', trailer: 'Launch trailer',
    cover: 'poster.webp', wiki: true, launch: '?launch=1',
  },
  {
    slug: 'tilth', name: 'Tilth', genre: 'The Garden We Keep',
    intro: 'Plant a row from seed and see what survives the seasons. Each plant keeps a history.',
    tip: 'Choose Visit Demo, then Plot 5. Pull up a ripe radish with a drag or press Enter twice.',
    controls: 'Mouse, touch or keyboard', duration: '0:40', trailer: 'Launch trailer',
    cover: 'poster.webp', wiki: true,
  },
];

export async function publishedGames() {
  const cases = await getCollection('projects', item => !item.data.draft);
  return releases.filter(game => cases.some(item => item.slug === game.slug)).map(game => ({
    ...game,
    icon: 'folder-' + game.slug,
    base: '/games/' + game.slug + '/',
    project: '/projects/' + game.slug + '/',
  }));
}

export type Game = Awaited<ReturnType<typeof publishedGames>>[number];
