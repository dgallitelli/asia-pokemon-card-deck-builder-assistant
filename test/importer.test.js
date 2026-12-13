'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const importer = require('../limitless-to-trainers.user.js');

const SAMPLE_DECK = `Pokémon: 15
3 Mega Darkrai ex PBL 48
2 Fezandipiti ex ASC 142
2 Pecharunt ex SFA 39
2 Mega Kangaskhan ex MEG 104
2 Meowth ex POR 62
2 Latias ex SSP 76
1 Volcanion ex JTG 31
1 Moltres PFL 14

Trainer: 34
3 Janine's Secret Art PRE 112
3 Team Rocket's Petrel ASC 207
3 Boss's Orders ASC 183
3 Lillie's Determination ASC 192
2 Ciphermaniac's Codebreaking PRE 104
3 Energy Switch MEG 115
2 Ultra Ball ASC 213
2 Dark Bell PBL 75
2 Night Stretcher ASC 196
2 Team Rocket's Transceiver ASC 209
2 Special Red Card CRI 82
2 Crushing Hammer POR 71
1 Precious Trolley SSP 185
2 Risky Ruins MEG 127
2 Battle Cage PFL 85

Energy: 11
9 Darkness Energy MEE 7
2 Prism Energy ASC 216`;

test('parses the complete 60-card Limitless example', () => {
  const result = importer.parseDeckList(SAMPLE_DECK);

  assert.deepEqual(result.errors, []);
  assert.equal(result.cards.length, 25);
  assert.equal(result.cards.reduce((sum, card) => sum + card.count, 0), 60);
  assert.deepEqual(
    result.cards.find((card) => card.name === 'Mega Darkrai ex'),
    {
      count: 3,
      name: 'Mega Darkrai ex',
      setCode: 'PBL',
      productCode: 'ME05',
      collector: '48',
      line: 2
    }
  );
});

test('reports malformed and unsupported entries with their line numbers', () => {
  const result = importer.parseDeckList('Pokémon: 2\nnot a card\n2 Pikachu XYZ 25');

  assert.equal(result.cards.length, 0);
  assert.match(result.errors[0], /Line 2: cannot parse/);
  assert.match(result.errors[1], /Line 3: set code XYZ is not available/);
});

test('uses product codes exposed by a localized regional builder', () => {
  const oldDocument = global.document;
  const oldLocation = global.location;
  global.location = { pathname: '/th/deck-build/' };
  global.document = {
    querySelectorAll: () => [{ value: 'SV4s' }, { value: 'S12a' }]
  };

  try {
    assert.equal(importer.resolveProductCode('sv4s'), 'SV4s');
    assert.equal(importer.resolveProductCode('S12A'), 'S12a');
    assert.equal(importer.resolveProductCode('ASC'), null);
  } finally {
    global.document = oldDocument;
    global.location = oldLocation;
  }
});

test('imports DLR using the product value of the regional filter', (t) => {
  const filters = [
    { value: 'ME06', labels: [{ textContent: 'Delta Reign ' }] }
  ];
  const oldDocument = global.document;
  const oldLocation = global.location;
  t.after(() => {
    global.document = oldDocument;
    global.location = oldLocation;
  });
  global.document = { querySelectorAll: () => filters };
  global.location = { pathname: '/sg/deck-build/' };

  const parsed = importer.parseDeckList('2 Heracross DLR 001');
  assert.deepEqual(parsed.errors, []);
  assert.equal(parsed.cards[0].productCode, 'ME06');

  const heracross = { id: '26880', name: 'Heracross' };
  assert.deepEqual(
    importer.resolveCard(parsed.cards[0], [heracross, { id: '26881', name: 'Surskit' }]),
    { card: heracross, warnings: [] }
  );

  global.location.pathname = '/th/deck-build/';
  assert.equal(importer.resolveProductCode('30C'), null);

  global.location.pathname = '/sg/deck-build/';
  filters.push({ value: 'other-delta-product', labels: [{ textContent: 'Delta Reign' }] });
  assert.equal(importer.resolveProductCode('DLR'), null);

  filters.push({ value: 'dLr', labels: [] });
  assert.equal(importer.resolveProductCode('DLR'), 'dLr');
});

test('resolves 30C by collector number in a mixed catalog without a product filter', () => {
  const parsed = importer.parseDeckList('1 Greninja ex 30C 021\n1 Greninja ex 30C 148\n1 Snorlax 30C 119');
  assert.deepEqual(parsed.errors, []);
  assert.deepEqual(parsed.cards.map((card) => card.productCode), ['30th', '30th', '30th']);

  const catalog = [
    { id: '26600', name: 'Greninja ex' },
    { id: '26028', name: 'Snorlax' },
    { id: '25930', name: 'Greninja ex' }
  ];
  assert.deepEqual(
    parsed.cards.map((entry) => importer.resolveCard(entry, catalog).card.id),
    ['25930', '26600', '26028']
  );
  assert.throws(() => importer.resolveCard(parsed.cards[0], catalog.slice(0, 2)), /could not verify/);
  assert.throws(() => importer.resolveCard({ ...parsed.cards[0], collector: '159' }, catalog), /unsupported/);
});

test('enables imports in the supported Asia and Japanese builders', () => {
  for (const locale of ['sg', 'my', 'ph', 'hk-en', 'id', 'tw', 'hk', 'jp']) {
    assert.equal(importer.isSupportedLocale(locale), true, `${locale} should be supported`);
  }
  for (const locale of ['th', 'unknown']) {
    assert.equal(importer.isSupportedLocale(locale), false, `${locale} should be blocked`);
    assert.match(importer.unsupportedRegionMessage(locale), /localized card catalog/);
  }
});

test('resolves Japanese printings by exact set and collector number, including basic Energy', async () => {
  const deck = '1 メガルカリオZex M7 057\n1 メガルカリオZex M7 57\n15 基本鋼エネルギー M6a M';
  const parsed = importer.parseDeckList(deck, 'jp');
  assert.deepEqual(parsed.errors, []);
  assert.match(importer.parseDeckList('1 基本鋼エネルギー M6a G', 'jp').errors[0], /cannot parse/);
  assert.match(importer.parseDeckList('1 基本鋼エネルギー M6a M', 'sg').errors[0], /cannot parse/);

  const details = {
    50950: { blockCode: 'M7', collectionCode: '079/078', cardName: 'メガルカリオZex', cardCategory: '1' },
    50912: { blockCode: 'M7', collectionCode: '057/078', cardName: 'メガルカリオZex', cardCategory: '1' },
    50752: { blockCode: 'M6a', collectionCode: '', cardName: '基本鋼エネルギー', cardCategory: '3' }
  };
  const calls = [];
  async function catalog(path, parameters) {
    calls.push([path, parameters]);
    if (path === 'deckThumbsImage.php') {
      return { result: 1, cardID: parameters.cardID, ...details[parameters.cardID] };
    }
    const ids = parameters.keyword === '基本鋼エネルギー'
      ? [50752]
      : parameters.page === 1 ? [50950] : [50912];
    return {
      result: 1, maxPage: ids[0] === 50752 ? 1 : 2,
      cardList: ids.map((id) => ({
        cardID: String(id),
        cardNameAltText: details[id].cardName,
        cardThumbFile: `/assets/images/card_images/large/${details[id].blockCode}/card.jpg`
      }))
    };
  }

  const result = await importer.resolveJapaneseDeck(parsed.cards, catalog);
  assert.deepEqual(result.cards.map(({ id, count }) => [id, count]), [['50912', 2], ['50752', 15]]);
  assert.equal(calls.length, 6);
  await assert.rejects(importer.resolveJapaneseDeck([{ ...parsed.cards[0], collector: '999' }], catalog),
    /Line 1: no verified Japanese printing/);
});

test('uses distinct local IDs for the two Greninja ex printings and matches basic Energy by type', () => {
  const cases = [
    { locale: 'id', product: 'MA6', ids: ['19667', '19799', '19840'] },
    { locale: 'tw', product: 'M6a', ids: ['19927', '20036', '20075'] },
    { locale: 'hk', product: 'M6a', ids: ['19629', '19738', '19777'] }
  ];
  for (const { locale, product, ids } of cases) {
    const parsed = importer.parseDeckList('1 Greninja ex 30C 021\n2 Greninja ex 30C 148\n9 Water Energy MEE 1', locale);
    assert.deepEqual(parsed.errors, []);
    assert.deepEqual(parsed.cards.map((card) => card.productCode), [product, product, product]);
    const catalog = ids.map((id) => ({ id })).reverse();
    assert.deepEqual(parsed.cards.map((entry) => importer.resolveCard(entry, catalog, locale).card.id), ids);
    assert.throws(() => importer.resolveCard(parsed.cards[0], catalog.slice(0, 2), locale), /no verified local printing/);
    assert.throws(() => importer.resolveCard({ ...parsed.cards[0], name: 'Pikachu' }, catalog, locale), /no verified local printing/);
    assert.throws(() => importer.resolveCard({ ...parsed.cards[0], collector: '050' }, catalog, locale), /no verified local printing/);
    assert.match(importer.parseDeckList('1 Pikachu SVI 25', locale).errors[0], /set code SVI is not available/);
  }
});

test('resolves a numbered card and checks its name', () => {
  const catalog = [
    { id: '10', name: 'First Card' },
    { id: '11', name: 'Second Card' }
  ];
  const result = importer.resolveCard({
    name: 'Second Card', collector: '2', productCode: 'SV01', setCode: 'SVI', line: 1
  }, catalog);

  assert.equal(result.card.id, '11');
  assert.deepEqual(result.warnings, []);
});

test('matches basic Energy by type instead of catalog position', () => {
  const catalog = [
    { id: '20', name: 'Basic Metal Energy' },
    { id: '21', name: 'Basic Darkness Energy' }
  ];
  const result = importer.resolveCard({
    name: 'Darkness Energy', collector: '7', productCode: 'Basic Energy ME', setCode: 'MEE', line: 1
  }, catalog);

  assert.equal(result.card.id, '21');
  assert.deepEqual(result.warnings, []);
});
