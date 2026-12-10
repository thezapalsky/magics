import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadBinder, missingBinderText, readBinderInventory, validateBinderInventory, validateBinderSceneLayout, sceneProxyText } from '../src/lib/binder.ts';
import { binderStats, matchesBinderCard } from '../src/lib/binder-utils.ts';

test('the completed character binder keeps the main target, bonus scope and gallery separate', () => {
  const { inventory, stats, cards, pages } = loadBinder();
  assert.deepEqual(stats, { mainOwned: 79, mainTarget: 79, mainMissing: 0, bonusOwned: 14,
    bonusReserved: 0, owned: 93, slots: 93, missing: 0, percent: 100 });
  assert.equal(inventory.evidence.source, 'IMG_8150.MOV');
  assert.equal(inventory.verifiedAt, '2026-11-17');
  assert.equal(inventory.ownershipConfirmation?.date, '2026-12-10');
  assert.ok(inventory.entries.every(card => card.status === 'owned' && card.placeholder === null));
  assert.equal(cards.length, 101); // Eight gallery cards, including two Passage printings.
  assert.equal(pages.length, 26);
  assert.deepEqual(pages[25].pockets.map(card => card?.name ?? null), ['Vulture, Scheming Scavenger', null, null, null]);
  assert.equal(new Set(cards.filter(card => card.characterSlot !== null).map(card => card.metadata.oracleId)).size, 93);
  assert.equal(cards.filter(card => card.name === 'Multiversal Passage').length, 2);
});

test('SPE spaces and the gallery offset preserve physical pocket coordinates', () => {
  const { cards } = loadBinder();
  for (const [slot, page, pocket] of [[2, 3, 2], [4, 3, 4], [44, 13, 4], [53, 16, 1], [60, 17, 4], [65, 19, 1]]) {
    const card = cards.find(card => card.characterSlot === slot)!;
    assert.equal(card.page, page); assert.equal(card.pocket, pocket);
    assert.equal(card.status, 'owned'); assert.equal(card.placeholder, null);
  }
  assert.equal(cards.find(card => card.key === 'gallery-8')!.page, 2);
  assert.equal(cards.find(card => card.key === 'gallery-8')!.pocket, 4);
});

test('filters distinguish bonuses from main cards and keep original slot numbers', () => {
  const { cards } = loadBinder();
  const select = (status: 'all' | 'owned' | 'missing', set: 'all' | 'SPM' | 'SPE' | 'Gallery', query = '') =>
    cards.filter(card => matchesBinderCard(card, { status, set, query }));
  assert.equal(select('all', 'SPM').length, 79);
  assert.equal(select('all', 'SPE').length, 14);
  assert.equal(select('all', 'Gallery').length, 8);
  assert.equal(select('owned', 'all').length, 101);
  assert.deepEqual(select('missing', 'SPE'), []);
  assert.equal(select('all', 'SPM', 'ghost-spider').length, 1);
  assert.equal(select('all', 'SPM', 'arana').length, 1);
  assert.equal(select('missing', 'Gallery').length, 0);
});

test('acquiring a bonus leaves the mandatory progress and every slot unchanged', () => {
  const inventory = structuredClone(readBinderInventory());
  inventory.entries[1].status = 'missing'; inventory.entries[1].placeholder = 'label';
  const before = inventory.entries.map(card => [card.slot, card.name]);
  assert.equal(binderStats(inventory).bonusOwned, 13);
  inventory.entries[1].status = 'owned'; inventory.entries[1].placeholder = null;
  validateBinderInventory(inventory);
  assert.equal(binderStats(inventory).mainOwned, 79);
  assert.equal(binderStats(inventory).bonusOwned, 14);
  assert.deepEqual(inventory.entries.map(card => [card.slot, card.name]), before);
});

test('duplicate identities, reordered slots and treating proxies as owned fail validation', () => {
  const duplicate = structuredClone(readBinderInventory()); duplicate.entries[1].name = duplicate.entries[0].name;
  assert.throws(() => validateBinderInventory(duplicate), /Duplicate binder character/);
  const moved = structuredClone(readBinderInventory()); moved.entries[0].slot = 2;
  assert.throws(() => validateBinderInventory(moved), /consecutive/);
  const proxy = structuredClone(readBinderInventory()); proxy.entries[0].placeholder = 'printed';
  assert.throws(() => validateBinderInventory(proxy), /ownership\/placeholder/);
});

test('missing exports include only missing names, use zeros and retain double-faced names', () => {
  assert.equal(missingBinderText('SPM'), '');
  assert.equal(missingBinderText('SPE'), '');
  const inventory = structuredClone(readBinderInventory());
  inventory.entries[0].status = 'missing'; inventory.entries[0].placeholder = 'printed';
  for (const slot of [2, 4, 44, 53, 60, 65]) {
    inventory.entries[slot - 1].status = 'missing'; inventory.entries[slot - 1].placeholder = 'label';
  }
  validateBinderInventory(inventory);
  assert.equal(missingBinderText('SPM', inventory), '1 Peter Parker // Amazing Spider-Man (SPM) 0010\n');
  const bonus = missingBinderText('SPE', inventory);
  assert.equal(bonus.trim().split('\n').length, 6);
  for (const number of ['0004', '0025', '0003', '0023', '0022', '0024']) assert.ok(bonus.includes(`(SPE) ${number}\n`));
  assert.deepEqual(sceneProxyText().trim().split('\n').map(line => line.slice(-4)), ['0203']);
  assert.ok(!sceneProxyText().includes('Gwen Stacy'));
  assert.ok(!sceneProxyText().includes('Miles Morales'));
  assert.ok(!sceneProxyText().includes('Spider-Punk'));
});

test('both scenes keep every original entry exactly once and preserve collection progress', () => {
  const { inventory, stats, cards, scenePlan } = loadBinder();
  assert.equal(scenePlan.status, 'planned');
  assert.equal(scenePlan.cards.length, 104);
  assert.equal(scenePlan.pages.length, 26);
  assert.ok(scenePlan.pages.every(page => page.pockets.every(card => card !== null)));
  assert.equal(new Set(scenePlan.cards.map(card => card.key)).size, 104);
  assert.deepEqual(new Set(scenePlan.cards.filter(card => card.characterSlot !== null).map(card => card.characterSlot)),
    new Set(cards.filter(card => card.characterSlot !== null).map(card => card.characterSlot)));
  assert.equal(scenePlan.cards.filter(card => card.characterSlot !== null).length, 93);
  assert.ok(scenePlan.cards.filter(card => card.characterSlot !== null).every(card => card.status === 'owned'));
  assert.equal(scenePlan.cards.filter(card => card.section === 'Scene extras').length, 3);
  assert.equal(scenePlan.cards.filter(card => card.name === 'Multiversal Passage').length, 2);
  assert.equal(scenePlan.pages[5].pockets[2]?.name, 'Peter Parker // Amazing Spider-Man');
  assert.deepEqual(scenePlan.pages[25].pockets.map(card => card?.name ?? null), ['Stegron the Dinosaur Man', 'Swarm, Being of Bees', 'Tombstone, Career Criminal', 'Vulture, Scheming Scavenger']);
  assert.deepEqual(binderStats(inventory), stats);
});

test('small scene joins across a spread while the big scene fills consecutive pockets', () => {
  const { scenePlan } = loadBinder();
  const printings = (page: number) => scenePlan.pages[page - 1].pockets.map(card => card?.collectorNumber ?? null);
  assert.deepEqual(printings(2), ['21', '22', '24', '25']);
  assert.deepEqual(printings(3), ['23', '226', '26', '171']);
  assert.deepEqual(printings(4), ['199', '108', '201', '78']);
  assert.deepEqual(printings(5), ['203', '204', '205', '206']);
  assert.deepEqual(printings(6), ['92', '180', '10', '4']);
  for (const number of ['200', '202']) {
    const card = scenePlan.cards.find(card => card.sceneCollectorNumber === number)!;
    assert.equal(card.initialFaceIndex, 1);
    assert.match(card.metadata.faces[card.initialFaceIndex].name, number === '200' ? /Ultimate Spider-Man/ : /Ghost-Spider/);
  }
});

test('ordered scene cards and missing artwork do not become owned characters', () => {
  const { inventory, scenePlan } = loadBinder();
  assert.equal(scenePlan.cards.filter(card => card.availability === 'ordered').length, 2);
  assert.ok(scenePlan.cards.filter(card => card.availability === 'ordered').every(card => card.status === 'missing' && card.characterSlot === null));
  assert.equal(scenePlan.cards.filter(card => card.availability === 'proxy').length, 1);
  for (const [slot, printing, optionalArtwork] of [[10, '108', '200'], [13, '78', '202'], [18, '92', '207']] as const) {
    const display = scenePlan.cards.find(card => card.characterSlot === slot)!;
    assert.equal(display.status, 'owned');
    assert.equal(display.identityStatus, 'owned');
    assert.equal(inventory.entries[slot - 1].status, 'owned');
    assert.equal(display.collectorNumber, printing);
    assert.equal(display.sceneCollectorNumber, optionalArtwork);
  }
  const select = (set: 'SPM' | 'SPE' | 'Scenes' | 'Gallery') => scenePlan.cards.filter(card => matchesBinderCard(card, { query: '', set, status: 'all' }));
  assert.equal(select('SPM').length, 79);
  assert.equal(select('SPE').length, 14);
  assert.equal(select('Scenes').length, 15);
  assert.equal(select('Gallery').length, 8); // Includes Passage 0206, now in the scene.
});

test('scene plans reject overlapping pockets, lost characters, gaps and wrong artwork order', () => {
  const { cards, scenePlan } = loadBinder();
  const overlap = structuredClone(scenePlan.cards);
  overlap[1].page = overlap[0].page; overlap[1].pocket = overlap[0].pocket;
  assert.throws(() => validateBinderSceneLayout(scenePlan, cards, overlap), /overlapping/);
  const lost = structuredClone(scenePlan.cards);
  lost.find(card => card.characterSlot === 1)!.key = 'lost-character';
  assert.throws(() => validateBinderSceneLayout(scenePlan, cards, lost), /Lost binder entry/);
  const gap = structuredClone(scenePlan.cards);
  gap.find(card => card.page === 1 && card.pocket === 1)!.page = 27;
  assert.throws(() => validateBinderSceneLayout({ ...scenePlan, pageCount: 27 }, cards, gap), /scope/);
  const reordered = structuredClone(scenePlan);
  reordered.scenes[0].cards[0].page = 3;
  assert.throws(() => validateBinderSceneLayout(reordered, cards, reordered.cards), /artwork order/);
  const split = structuredClone(scenePlan);
  split.scenes[1].cards[0].pocket = 2;
  assert.throws(() => validateBinderSceneLayout(split, cards, split.cards), /artwork order/);
  const unowned = structuredClone(scenePlan);
  unowned.scenes[1].cards.find(card => card.characterSlot === 13)!.availability = 'proxy';
  assert.throws(() => validateBinderSceneLayout(unowned, cards, unowned.cards), /No owned replacement/);
});
