import { test } from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { createHash } from 'node:crypto';
import { families, loadCache, loadCover, loadDeck, readSource } from '../src/lib/decks.ts';
import { cardKey, exportDeck, parseDeck } from '../src/lib/parser.ts';
import { CARD_VIEWS, DEFAULT_CARD_VIEW, groupBasicCopies, groupByMana, isCardView, isLand, selectCards } from '../src/lib/card-utils.ts';

test('every snapshot is complete, source-preserving and cached', () => {
  const cache = loadCache();
  assert.equal(families.length, 8);
  for (const family of families) for (const snapshot of family.versions) {
    const deck = loadDeck(family, snapshot.version, cache);
    assert.equal(deck.total, 100);
    assert.equal(deck.exportText, exportDeck(parseDeck(readSource(snapshot.source))));
    assert.ok(deck.cards.every(card => card.metadata.faces.length));
  }
});

test('Angels preserves the supplied Calling All Angels list with Giada and 32 Plains', () => {
  const family = families.find(family => family.id === 'angels')!;
  const deck = loadDeck(family, '0.1.0');
  const source = parseDeck(deck.exportText);
  assert.equal(family.title, 'Angels');
  assert.equal(family.medium, 'Paper');
  assert.equal(family.format, 'Commander');
  assert.equal(deck.snapshot.status, 'Saved list');
  assert.equal(deck.commander.name, 'Giada, Font of Hope');
  assert.equal(deck.commander.quantity, 1);
  assert.equal(deck.total, 100);
  assert.equal(deck.landCount, 38);
  assert.equal(deck.cards.find(card => card.name === 'Plains')!.quantity, 32);
  assert.deepEqual(deck.commander.metadata.colorIdentity, ['W']);
  const signature = [source.commander.name, ...source.entries.map(card => `${card.quantity} ${card.name}`).sort()];
  assert.equal(createHash('sha256').update(JSON.stringify(signature)).digest('hex'),
    '1d0473d269d03da144de55970259bee5993c2e4d83bb3d7025f070f9d0445d8d');
});

test('Norman Osborn Villains preserves the approved paper snapshot and basic lands', () => {
  const family = families.find(family => family.id === 'norman-villains')!;
  const deck = loadDeck(family, '0.1.0');
  const source = parseDeck(deck.exportText);
  assert.equal(deck.commander.name, 'Norman Osborn // Green Goblin');
  assert.deepEqual([...deck.commander.metadata.colorIdentity].sort(), ['B', 'R', 'U']);
  assert.equal(deck.commander.metadata.faces.length, 2);
  assert.equal(deck.total, 100);
  assert.equal(deck.landCount, 39);
  assert.deepEqual(source.entries.filter(card => card.quantity > 1).map(card => [card.name, card.quantity]), [
    ['Island', 12], ['Swamp', 9], ['Mountain', 8],
  ]);
  const signature = [source.commander.name, ...source.entries.map(card => `${card.quantity} ${card.name}`).sort()];
  assert.equal(createHash('sha256').update(JSON.stringify(signature)).digest('hex'),
    '5a2eaf91b02d7dc322553c7de85989e69ecc269e7e75b87f005087b8b76ac102');
});

test('paper cover uses the selected FDN 349 printing without changing any deck or export', () => {
  const cache = loadCache();
  for (const family of families) {
    const deck = loadDeck(family, family.defaultVersion, cache);
    const commander = structuredClone(deck.commander);
    const exported = deck.exportText;
    const cover = loadCover(deck, cache);
    if (family.id === 'paper-lathril') {
      assert.equal(cover.set, 'fdn');
      assert.equal(cover.collectorNumber, '349');
      assert.equal(cover.scryfallUrl, 'https://scryfall.com/card/fdn/349/lathril-blade-of-the-elves');
      assert.notEqual(cover.id, deck.commander.metadata.id);
      assert.equal(cover.oracleId, deck.commander.metadata.oracleId);
    } else assert.equal(cover, deck.commander.metadata);
    assert.deepEqual(deck.commander, commander);
    assert.equal(deck.exportText, exported);
    assert.equal(deck.exportText, exportDeck(parseDeck(readSource(deck.snapshot.source))));
  }
});

test('missing, mismatched or imageless cover printings fail closed', () => {
  const deck = loadDeck(families.find(family => family.id === 'paper-lathril')!, '0.3.3');
  const key = cardKey({ ...deck.family.coverPrinting!, quantity: 1 });
  const missing = structuredClone(loadCache());
  delete missing.cards[key];
  assert.throws(() => loadCover(deck, missing), /Missing cover metadata/);
  const wrongPrinting = structuredClone(loadCache());
  wrongPrinting.cards[key].collectorNumber = '242';
  assert.throws(() => loadCover(deck, wrongPrinting), /Incorrect cover printing/);
  const wrongIdentity = structuredClone(loadCache());
  wrongIdentity.cards[key].oracleId = 'another-card';
  assert.throws(() => loadCover(deck, wrongIdentity), /Incorrect cover printing/);
  const noImage = structuredClone(loadCache());
  delete noImage.cards[key].faces[0].images;
  assert.throws(() => loadCover(deck, noImage), /Missing cover artwork/);
});

test('paper 0.3.3 records exactly the accepted six swaps and synchronizes every release export', () => {
  const paper = families.find(family => family.id === 'paper-lathril')!;
  const previous = loadDeck(paper, '0.3.2');
  const current = loadDeck(paper, '0.3.3');
  const oldEntries = parseDeck(previous.exportText).entries;
  const newEntries = parseDeck(current.exportText).entries;
  const oldByName = new Map(oldEntries.map(card => [card.name, card.quantity]));
  const newByName = new Map(newEntries.map(card => [card.name, card.quantity]));
  const removed = oldEntries.filter(card => !newByName.has(card.name));
  const added = newEntries.filter(card => !oldByName.has(card.name));
  assert.deepEqual(removed.map(card => card.name).sort(), [
    'Adaptive Automaton', 'Elvish Aberration', 'Iron-Shield Elf',
    'Llanowar Stalker', 'Vampiric Rites', 'Vengeful Bloodwitch',
  ].sort());
  assert.deepEqual(added.map(card => card.name).sort(), [
    'Elvish Visionary', "Morcant's Loyalist", 'Skemfar Shadowsage',
    'Sylvan Ranger', 'Wood Elves', 'Woodland Weavemaster',
  ].sort());
  assert.ok([...removed, ...added].every(card => card.quantity === 1));
  for (const card of oldEntries) if (newByName.has(card.name)) {
    assert.equal(newByName.get(card.name), card.quantity);
  }
  assert.equal(current.commander.name, previous.commander.name);
  assert.equal(current.landCount, 35);
  assert.equal(paper.defaultVersion, '0.3.3');
  assert.equal(readSource('VERSION').trim(), '0.3.3');
  for (const source of [
    'decks/lathril/decklist.txt',
    'decks/lathril/exports/paper-0.3.3.txt',
    'experiments/EXP-006-paper-elf-tuning/decklist.txt',
  ]) assert.equal(exportDeck(parseDeck(readSource(source))), current.exportText);
  assert.equal(exportDeck(parseDeck(readSource('experiments/EXP-006-paper-elf-tuning/baseline.txt'))), previous.exportText);
  const forge = readSource('decks/lathril/forge.dck')
    .replace(/^\[metadata\]\r?\nName=[^\r\n]+\r?\n/, '')
    .replace('[Commander]', 'Commander').replace('[Main]', 'Deck');
  assert.equal(exportDeck(parseDeck(forge)), current.exportText);
});

test('paper and Arena 0.3.3 differ only in the three recorded proxies', () => {
  const paper = loadDeck(families.find(family => family.id === 'paper-lathril')!, '0.3.3');
  const arena = loadDeck(families.find(family => family.id === 'arena-simulator')!, '0.3.3');
  const entries = (text: string) => {
    const deck = parseDeck(text);
    return new Map([deck.commander, ...deck.entries].map(card => [card.name, card.quantity]));
  };
  const expected = entries(paper.exportText);
  for (const [paperName, arenaName] of [
    ['Sol Ring', 'Mind Stone'],
    ["Commander's Sphere", 'The Soul Stone'],
    ['Risky Research', 'Cost of Brilliance'],
  ]) {
    assert.equal(expected.get(paperName), 1);
    expected.delete(paperName);
    expected.set(arenaName, 1);
  }
  assert.deepEqual(entries(arena.exportText), expected);
  assert.equal(paper.landCount, arena.landCount);
  assert.equal(arena.snapshot.status, 'Test target');
});

test('built Paper Sacrifice preserves all Arena 3.0 card choices and synchronizes its paper records', () => {
  const paper = loadDeck(families.find(family => family.id === 'paper-sacrifice')!, '3.0.0');
  const arena = loadDeck(families.find(family => family.id === 'sacrifice')!, '3.0');
  const signature = (text: string) => {
    const deck = parseDeck(text);
    return [deck.commander.name, ...deck.entries.map(card => `${card.quantity} ${card.name}`).sort()];
  };
  assert.deepEqual(signature(paper.exportText), signature(arena.exportText));
  assert.equal(paper.family.medium, 'Paper');
  assert.equal(paper.family.format, 'Commander');
  assert.equal(paper.family.defaultVersion, '3.0.0');
  assert.equal(paper.snapshot.status, 'Built');
  assert.equal(paper.landCount, 35);
  assert.equal(paper.cards.find(card => card.name === 'Swamp')!.quantity, 31);
  assert.equal(readSource('decks/sacrifice/VERSION').trim(), '3.0.0');
  assert.equal(readSource('VERSION').trim(), '0.3.3');
  assert.equal(exportDeck(parseDeck(readSource('decks/sacrifice/decklist.txt'))), paper.exportText);
  const forge = readSource('decks/sacrifice/forge.dck')
    .replace(/^\[metadata\]\r?\nName=[^\r\n]+\r?\n/, '')
    .replace('[Commander]', 'Commander').replace('[Main]', 'Deck');
  assert.equal(exportDeck(parseDeck(forge)), paper.exportText);
  const sourceCards = [arena.commander, ...arena.cards];
  for (const card of [paper.commander, ...paper.cards]) {
    assert.equal(card.set, undefined, 'Paper export must not claim an Arena printing');
    const original = sourceCards.find(entry => entry.name === card.name)!;
    assert.equal(card.metadata.oracleId ?? card.metadata.id, original.metadata.oracleId ?? original.metadata.id);
    assert.deepEqual(card.metadata.faces.map(face => [face.name, face.oracleText]), original.metadata.faces.map(face => [face.name, face.oracleText]));
    assert.ok(!card.metadata.digitalRebalanced);
  }
});

test('search covers rules, type and names; lands sort last; empty results work', () => {
  const deck = loadDeck(families[0], families[0].defaultVersion);
  const sorted = selectCards(deck.cards);
  const firstLand = sorted.findIndex(isLand);
  assert.ok(sorted.slice(firstLand).every(isLand));
  assert.ok(selectCards(deck.cards, 'Sol Ring').some(card => card.name === 'Sol Ring'));
  assert.ok(selectCards(deck.cards, '', 'Creature').every(card => card.metadata.faces.some(face => face.typeLine.includes('Creature'))));
  assert.ok(selectCards(deck.cards, 'graveyard').length > 0);
  assert.deepEqual(selectCards(deck.cards, 'not-a-real-card'), []);
});

test('invalid snapshots, missing metadata, duplicate nonbasics fail closed', () => {
  assert.throws(() => loadDeck(families[0], '99.9'));
  assert.throws(() => loadDeck(families[0], families[0].defaultVersion, { schemaVersion: 1, updatedAt: '', cards: {} }), /Missing card metadata/);
  const cache = structuredClone(loadCache());
  const sol = Object.values(cache.cards).find(card => card.name === 'Sol Ring')!;
  const signet = Object.values(cache.cards).find(card => card.name === 'Arcane Signet')!;
  sol.oracleId = signet.oracleId;
  assert.throws(() => loadDeck(families[0], families[0].defaultVersion, cache), /Duplicate nonbasic/);
});

test('digital variants keep their names and their sourced rebalanced rules', () => {
  const deck = loadDeck(families.find(family => family.id === 'elves')!, '4.1');
  const avenger = deck.cards.find(card => card.name === 'A-Skemfar Avenger')!;
  const harald = deck.cards.find(card => card.name === 'A-Harald, King of Skemfar')!;
  assert.equal(avenger.metadata.name, avenger.name);
  assert.ok(avenger.metadata.digitalRebalanced);
  assert.doesNotMatch(avenger.metadata.faces[0].oracleText, /nontoken/);
  assert.match(harald.metadata.faces[0].oracleText, /seven/);
  assert.match(harald.metadata.rulesSource!, /magic.wizards.com/);
});

test('repeated basics combine visually without mutating source entries', () => {
  const deck = loadDeck(families[0], families[0].defaultVersion);
  const forest = deck.cards.find(card => card.name === 'Forest')!;
  const entries = [{ ...forest, quantity: 6 }, { ...forest, quantity: 10, key: 'another-printing' }];
  const combined = groupBasicCopies(entries);
  assert.equal(combined.length, 1);
  assert.equal(combined[0].quantity, 16);
  assert.equal(entries[0].quantity, 6);
  assert.equal(entries[1].quantity, 10);
});

test('mana columns preserve every card and quantity, with X at zero and lands last', () => {
  const deck = loadDeck(families[0], families[0].defaultVersion);
  const groups = groupByMana(selectCards(deck.cards));
  assert.equal(groups.at(-1)!.id, 'lands');
  assert.equal(groups.reduce((sum, group) => sum + group.quantity, 0), 99);
  assert.equal(groups.reduce((sum, group) => sum + group.cards.length, 0), deck.cards.length);
  // Celestial Reunion is XG: X contributes zero, while G contributes one.
  assert.ok(groups.find(group => group.id === '1')!.cards.some(card => card.name === 'Celestial Reunion'));
  const zeroMana = { ...deck.cards[0], metadata: { ...deck.cards[0].metadata, manaValue: 0 } };
  assert.equal(groupByMana([zeroMana])[0].id, '0');
  assert.ok(groups.at(-1)!.cards.every(isLand));
  assert.deepEqual(groupByMana([]), []);
});

test('only supported card layouts may be restored from browser storage', () => {
  assert.equal(DEFAULT_CARD_VIEW, 'stacks');
  assert.deepEqual(CARD_VIEWS.map(view => view.id), ['stacks', 'browse', 'grid', 'list']);
  for (const mode of ['grid', 'stacks', 'browse', 'list']) assert.ok(isCardView(mode));
  for (const mode of [null, '', 'unknown', 1, {}]) assert.equal(isCardView(mode), false);
});

test('no-cost spells have a trailing column, distinct from zero-mana spells and lands', () => {
  const deck = loadDeck(families[0], families[0].defaultVersion);
  const base = deck.cards.find(card => !isLand(card))!;
  const withCost = (name: string, manaCost: string) => ({ ...base, name, key: name,
    metadata: { ...base.metadata, manaValue: 0, faces: [{ ...base.metadata.faces[0], manaCost }] } });
  const noCost = withCost('No-cost fixture', '');
  const zero = withCost('Zero-mana fixture', '{0}');
  const x = withCost('X-only fixture', '{X}');
  const forest = deck.cards.find(card => card.name === 'Forest')!;
  const groups = groupByMana([forest, noCost, zero, x, base]);
  assert.deepEqual(groups.map(group => group.id), ['0', String(base.metadata.manaValue), 'no-cost', 'lands']);
  assert.deepEqual(groups[0].cards.map(card => card.name), [zero.name, x.name]);
  assert.equal(groups.at(-2)!.label, 'No mana cost');
  assert.equal(groups.at(-1)!.quantity, forest.quantity);
  for (const family of families) for (const version of family.versions) {
    const snapshot = loadDeck(family, version.version);
    const columns = groupByMana(selectCards(snapshot.cards));
    assert.equal(columns.reduce((sum, column) => sum + column.quantity, 0), 99);
    assert.equal(columns.at(-1)!.quantity, snapshot.landCount);
  }
});

test('100-card local filtering stays below the interaction budget', () => {
  const deck = loadDeck(families[0], families[0].defaultVersion);
  const fixture = [...deck.cards, ...deck.cards].slice(0, 100);
  const start = performance.now();
  for (let i = 0; i < 100; i++) selectCards(fixture, i % 2 ? 'elf' : '', 'All', 'mana');
  const average = (performance.now() - start) / 100;
  console.log(`Filter/sort average: ${average.toFixed(2)} ms on a 100-entry fixture`);
  assert.ok(average < 100);
});
