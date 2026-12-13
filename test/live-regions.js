'use strict';

const assert = require('node:assert/strict');
const { parseDeckList, resolveCard, resolveJapaneseDeck } = require('../limitless-to-trainers.user.js');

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

// Limitless's Japanese clipboard export for City League deck 80593.
const JAPANESE_SAMPLE_DECK = `Pokémon: 20
4 ダンバル SV8a 106
4 メタング SV8a 107
1 メタグロス M4 59
2 リオル SVM 64
2 メガルカリオZex M7 57
2 モグリュー M5 44
2 メガドリュウズex M5 63
2 ゲノセクトex M2a 119
1 シェイミ M2a 12

Trainer: 25
4 ロケット団のラムダ M2a 179
3 ボスの指令 SV4a 181
2 ジャッジマン SV9a 62
2 ミツルの思いやり M1S 60
1 タケシのスカウト SV9 96
1 からておうの稽古 MC 704
4 ロケット団のレシーバー M2a 160
1 なかよしポフィン M2a 153
1 エネルギーリサイクル M2a 147
1 ツールスクラッパー M2a 151
1 夜のタンカ M2a 159
1 プレシャスキャリー MC 658
1 ふうせん M2a 165
1 グラビティーマウンテン M2a 183
1 ファイトアリーナ M7 78

Energy: 15
15 基本鋼エネルギー M6a M`;

const LOCALIZED_PRINTING_IDS = {
  id: ['19667', '19767', '19799', '19840'],
  tw: ['19927', '20007', '20036', '20075'],
  hk: ['19629', '19709', '19738', '19777']
};

function decodeJsString(value) {
  return value
    .replace(/\\'/g, "'")
    .replace(/\\\\/g, '\\')
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r');
}

function parseCatalog(view) {
  const cards = [];
  const seen = new Set();
  const pattern = /cardList\.push\(\{\s*imgFileSrc:\s*'((?:\\.|[^'])*)',\s*cardId:\s*'(\d+)',\s*cardName:\s*'((?:\\.|[^'])*)',\s*legendaryFlg:\s*'([^']*)'/g;
  let match;

  while ((match = pattern.exec(view)) !== null) {
    if (seen.has(match[2])) continue;
    seen.add(match[2]);
    cards.push({
      id: match[2],
      name: decodeJsString(match[3]),
      image: decodeJsString(match[1]),
      legendary: match[4]
    });
  }

  return cards;
}

class HttpSession {
  constructor(base) {
    this.base = base;
    this.cookies = new Map();
  }

  absorbCookies(headers) {
    for (const value of headers.getSetCookie()) {
      const pair = value.split(';', 1)[0];
      const separator = pair.indexOf('=');
      if (separator > 0) this.cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
    }
  }

  cookieHeader() {
    return [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; ');
  }

  async start() {
    const response = await fetch(this.base, {
      headers: { 'user-agent': 'asia-pokemon-card-deck-builder-assistant/1.0 (+GitHub Actions)' }
    });
    this.absorbCookies(response.headers);
    assert.equal(response.ok, true, `${this.base} returned HTTP ${response.status}`);
  }

  async postForm(path, fields) {
    const url = new URL(path, this.base).href;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        accept: 'application/json, text/javascript, */*; q=0.01',
        'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
        cookie: this.cookieHeader(),
        referer: this.base,
        'user-agent': 'asia-pokemon-card-deck-builder-assistant/1.0 (+GitHub Actions)',
        'x-requested-with': 'XMLHttpRequest'
      },
      body: new URLSearchParams(fields)
    });

    this.absorbCookies(response.headers);
    const text = await response.text();
    assert.equal(response.ok, true, `${url} returned HTTP ${response.status}: ${text.slice(0, 300)}`);
    return JSON.parse(text);
  }
}

async function fetchCatalog(session, productCode) {
  const payload = await session.postForm('search_card/', {
    freeword: '',
    cardType: 'all',
    formProduct: productCode,
    formProductIds: '',
    formDeckList: ''
  });
  const catalog = parseCatalog(payload.view || '');
  assert.ok(catalog.length, `${session.base}: no cards returned for ${productCode}`);
  return catalog;
}

async function testLocale(locale) {
  const session = new HttpSession(`https://asia.pokemon-card.com/${locale}/deck-build/`);
  await session.start();

  const parsed = parseDeckList(SAMPLE_DECK);
  assert.deepEqual(parsed.errors, []);
  assert.equal(parsed.cards.reduce((sum, card) => sum + card.count, 0), 60);

  const productCodes = [...new Set(parsed.cards.map((card) => card.productCode))];
  const catalogs = new Map();
  for (const productCode of productCodes) {
    catalogs.set(productCode, await fetchCatalog(session, productCode));
  }

  const warnings = [];
  const resolved = parsed.cards.map((entry) => {
    const result = resolveCard(entry, catalogs.get(entry.productCode));
    warnings.push(...result.warnings);
    return { ...entry, ...result.card };
  });

  const deckData = resolved.map((card) => ({
    cardId: card.id,
    cardName: card.name,
    count: String(card.count)
  }));
  assert.equal(deckData.reduce((sum, card) => sum + Number(card.count), 0), 60);

  console.log(`${locale}: PASS — 60 cards, ${deckData.length} printings, ${productCodes.length} live catalogs, ${warnings.length} warnings`);

  const anniversary = parseDeckList('1 Greninja ex 30C 021\n1 Snorlax 30C 119\n1 Greninja ex 30C 148');
  assert.deepEqual(anniversary.errors, []);
  const anniversaryCatalog = await fetchCatalog(session, anniversary.cards[0].productCode);
  assert.deepEqual(
    anniversary.cards.map((entry) => resolveCard(entry, anniversaryCatalog).card.id),
    ['25930', '26028', '26600']
  );
  console.log(`${locale}: PASS — 30C Greninja ex 021 and 148, Snorlax 119`);
}

async function testLocalizedLocale(locale) {
  const session = new HttpSession(`https://asia.pokemon-card.com/${locale}/deck-build/`);
  await session.start();

  const deck = '2 Greninja ex 30C 021\n2 Snorlax 30C 119\n2 Greninja ex 30C 148\n54 Water Energy MEE 3';
  const parsed = parseDeckList(deck, locale);
  assert.deepEqual(parsed.errors, []);
  assert.equal(parsed.cards.reduce((sum, card) => sum + card.count, 0), 60);
  const catalog = await fetchCatalog(session, parsed.cards[0].productCode);
  assert.deepEqual(
    parsed.cards.map((entry) => resolveCard(entry, catalog, locale).card.id),
    LOCALIZED_PRINTING_IDS[locale]
  );
  console.log(`${locale}: PASS — localized Greninja ex 021 and 148, Snorlax 119 and Water Energy`);
}

async function testJapan() {
  const parsed = parseDeckList(JAPANESE_SAMPLE_DECK, 'jp');
  assert.deepEqual(parsed.errors, []);
  const result = await resolveJapaneseDeck(parsed.cards, async (path, parameters) => {
    const url = `https://www.pokemon-card.com/deck/${path}?${new URLSearchParams(parameters)}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    assert.ok(response.ok, `${url} returned HTTP ${response.status}`);
    return response.json();
  });
  assert.equal(result.cards.length, 25);
  assert.equal(result.cards.reduce((sum, card) => sum + card.count, 0), 60);
  assert.deepEqual(
    result.cards.filter((card) => card.setCode === 'M7').map(({ id, count }) => [id, count]),
    [['50912', 2], ['50933', 1]]
  );
  assert.equal(result.cards.find(({ id }) => id === '50752').count, 15);
  console.log('jp: PASS — 60 cards, both M7 printings and basic Metal Energy');
}

async function main() {
  const locales = process.argv.slice(2);
  assert.ok(locales.length, 'Pass one or more locale codes, for example: my ph');
  for (const locale of locales) {
    if (locale === 'jp') await testJapan();
    else if (Object.hasOwn(LOCALIZED_PRINTING_IDS, locale)) await testLocalizedLocale(locale);
    else await testLocale(locale);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
