// ==UserScript==
// @name         Pokémon TCG Asia Deck Builder Assistant
// @namespace    https://github.com/dgallitelli
// @version      1.3.0
// @description  Import Limitless deck lists into official Pokémon TCG Asia and Japan deck builders.
// @author       Davide Gallitelli
// @license      MIT
// @homepageURL  https://github.com/dgallitelli/asia-pokemon-card-deck-builder-assistant
// @supportURL   https://github.com/dgallitelli/asia-pokemon-card-deck-builder-assistant/issues
// @downloadURL  https://raw.githubusercontent.com/dgallitelli/asia-pokemon-card-deck-builder-assistant/main/limitless-to-trainers.user.js
// @updateURL    https://raw.githubusercontent.com/dgallitelli/asia-pokemon-card-deck-builder-assistant/main/limitless-to-trainers.user.js
// @match        https://asia.pokemon-card.com/*/deck-build/
// @match        https://asia.pokemon-card.com/*/deck-build/?*
// @match        https://www.pokemon-card.com/deck/deck.html*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const testMode = typeof module !== 'undefined' && Boolean(module.exports);
  const japaneseBuilder = !testMode && location.hostname === 'www.pokemon-card.com';
  if (!testMode && !document.getElementById(japaneseBuilder ? 'inputArea' : 'deckCreatePage')) return;

  /*
   * Limitless set code -> Trainers Website product code.
   * The right-hand values are the product codes used by the English Asia sites.
   */
  const SET_CODES = Object.freeze({
    SSH: 'SWSH01', RCL: 'SWSH02', DAA: 'SWSH03', CPA: 'SWSH3.5',
    VIV: 'SWSH04', SHF: 'SWSH4.5', BST: 'SWSH05', CRE: 'SWSH06',
    EVS: 'SWSH07', FST: 'SWSH08', BRS: 'SWSH09', ASR: 'SWSH10',
    LOR: 'SWSH11', SIT: 'SWSH12', CRZ: 'SWSH12.5', CEL: '25th',
    PGO: 'PGO', SWSH: 'SW-P',

    SVI: 'SV01', PAL: 'SV02', OBF: 'SV03', MEW: 'SV3.5',
    PAR: 'SV04', PAF: 'SV4.5', TEF: 'SV05', TWM: 'SV06',
    SFA: 'SV6.5', SCR: 'SV07', SSP: 'SV08', PRE: 'SV8.5',
    JTG: 'SV09', DRI: 'SV10', BLK: 'ZSV10.5', WHT: 'RSV10.5',
    SVP: 'SVP',

    MEG: 'ME01', PFL: 'ME02', ASC: 'ME2.5', POR: 'ME03',
    CRI: 'ME04', PBL: 'ME05', MEP: 'MEP', '30C': '30th',

    SVE: 'Basic Energy SV', MEE: 'Basic Energy ME'
  });

  const INTERNATIONAL_ENGLISH_LOCALES = new Set(['sg', 'my', 'ph', 'hk-en']);
  const LOCALIZED_CELEBRATION_PRODUCTS = new Map([
    ['id', 'MA6'], ['tw', 'M6a'], ['hk', 'M6a']
  ]);
  // English 30C collector numbers mapped to official local printing IDs.
  // The regional sets omit some cards and use their own collector numbers.
  const LOCALIZED_CELEBRATION_PRINTINGS = {
    1: { name: 'Exeggcute', id: 19647, tw: 19913, hk: 19615 },
    2: { name: 'Alolan Exeggutor', id: 19648, tw: 19914, hk: 19616 },
    3: { name: 'Volbeat', id: 19649, tw: 19915, hk: 19617 },
    8: { name: 'Vivillon', id: 19654, tw: 19917, hk: 19619 },
    12: { name: 'Ho-Oh', id: 19658, tw: 19919, hk: 19621 },
    14: { name: 'Reshiram', id: 19660, tw: 19920, hk: 19622 },
    15: { name: 'Fuecoco ex', id: 19661, tw: 19921, hk: 19623 },
    16: { name: 'Slowpoke', id: 19662, tw: 19922, hk: 19624 },
    17: { name: 'Lapras', id: 19663, tw: 19923, hk: 19625 },
    18: { name: 'Articuno', id: 19664, tw: 19924, hk: 19626 },
    20: { name: 'Palkia', id: 19666, tw: 19926, hk: 19628 },
    21: { name: 'Greninja ex', id: 19667, tw: 19927, hk: 19629 },
    53: { name: 'Pikachu ex', id: 19699, tw: 19959, hk: 19661 },
    54: { name: 'Pikachu ex', id: 19700, tw: 19960, hk: 19662 },
    55: { name: 'Zapdos', id: 19701, tw: 19961, hk: 19663 },
    56: { name: 'Zekrom', id: 19702, tw: 19962, hk: 19664 },
    60: { name: 'Toxtricity', id: 19705, tw: 19963, hk: 19665 },
    61: { name: 'Morpeko', id: 19707, tw: 19964, hk: 19666 },
    62: { name: 'Miraidon', id: 19708, tw: 19965, hk: 19667 },
    63: { name: 'Mewtwo', id: 19709, tw: 19966, hk: 19668 },
    64: { name: 'Mewtwo ex', id: 19711, tw: 19967, hk: 19669 },
    65: { name: 'Mew', id: 19712, tw: 19968, hk: 19670 },
    66: { name: 'Mew ex', id: 19714, tw: 19969, hk: 19671 },
    69: { name: 'Espeon', id: 19717, tw: 19970, hk: 19672 },
    71: { name: 'Sylveon ex', id: 19719, tw: 19971, hk: 19673 },
    72: { name: 'Unown', id: 19720, tw: 19972, hk: 19674 },
    73: { name: 'Drifloon', id: 19721, tw: 19973, hk: 19675 },
    75: { name: 'Chandelure', id: 19723, tw: 19974, hk: 19676 },
    76: { name: 'Xerneas', id: 19724, tw: 19975, hk: 19677 },
    78: { name: 'Cosmog', id: 19726, tw: 19976, hk: 19678 },
    80: { name: 'Lunala', id: 19728, tw: 19978, hk: 19680 },
    81: { name: 'Gimmighoul', id: 19729, tw: 19979, hk: 19681 },
    82: { name: 'Groudon', id: 19730, tw: 19980, hk: 19682 },
    83: { name: 'Lucario', id: 19731, tw: 19981, hk: 19683 },
    84: { name: 'Seismitoad', id: 19732, tw: 19982, hk: 19684 },
    85: { name: 'Lycanroc', id: 19733, tw: 19983, hk: 19685 },
    86: { name: 'Koraidon', id: 19734, tw: 19984, hk: 19686 },
    87: { name: 'Nidoran♀', id: 19735, tw: 19985, hk: 19687 },
    88: { name: 'Nidorina', id: 19736, tw: 19986, hk: 19688 },
    89: { name: 'Alolan Meowth', id: 19737, tw: 19987, hk: 19689 },
    90: { name: 'Gengar ex', id: 19738, tw: 19988, hk: 19690 },
    91: { name: 'Umbreon', id: 19739, tw: 19989, hk: 19691 },
    94: { name: 'Scraggy', id: 19742, tw: 19990, hk: 19692 },
    100: { name: 'Yveltal', id: 19748, tw: 19991, hk: 19693 },
    101: { name: 'Galarian Meowth', id: 19749, tw: 19992, hk: 19694 },
    102: { name: 'Jirachi ex', id: 19750, tw: 19993, hk: 19695 },
    103: { name: 'Dialga', id: 19751, tw: 19994, hk: 19696 },
    104: { name: 'Ferrothorn', id: 19752, tw: 19995, hk: 19697 },
    105: { name: 'Solgaleo', id: 19753, tw: 19996, hk: 19698 },
    108: { name: 'Gholdengo', id: 19756, tw: 19999, hk: 19701 },
    109: { name: 'Salamence ex', id: 19757, tw: 20000, hk: 19702 },
    112: { name: 'Kommo-o', id: 19760, tw: 20003, hk: 19705 },
    113: { name: 'Meowth', id: 19761, tw: 20004, hk: 19706 },
    116: { name: 'Eevee', id: 19764, tw: 20006, hk: 19708 },
    119: { name: 'Snorlax', id: 19767, tw: 20007, hk: 19709 },
    120: { name: 'Igglybuff', id: 19768, tw: 20008, hk: 19710 },
    122: { name: 'Hisuian Zorua', id: 19770, tw: 20010, hk: 19712 },
    123: { name: 'Hisuian Zoroark', id: 19771, tw: 20011, hk: 19713 },
    125: { name: 'Maushold', id: 19773, tw: 20012, hk: 19714 },
    126: { name: 'Poké Pad', id: 19775, tw: 20014, hk: 19716 },
    127: { name: 'Switch', id: 19776, tw: 20015, hk: 19717 },
    129: { name: 'Alolan Exeggutor', id: 19777, tw: 20016, hk: 19718 },
    130: { name: 'Moltres', id: 19778, tw: 20017, hk: 19719 },
    131: { name: 'Lapras', id: 19780, tw: 20018, hk: 19720 },
    132: { name: 'Articuno', id: 19781, tw: 20019, hk: 19721 },
    133: { name: 'Zapdos', id: 19782, tw: 20020, hk: 19722 },
    134: { name: 'Toxtricity', id: 19784, tw: 20021, hk: 19723 },
    135: { name: 'Morpeko', id: 19785, tw: 20022, hk: 19724 },
    136: { name: 'Drifloon', id: 19786, tw: 20023, hk: 19725 },
    137: { name: 'Chandelure', id: 19787, tw: 20024, hk: 19726 },
    138: { name: 'Lycanroc', id: 19788, tw: 20025, hk: 19727 },
    139: { name: 'Alolan Meowth', id: 19790, tw: 20027, hk: 19729 },
    140: { name: 'Scraggy', id: 19791, tw: 20028, hk: 19730 },
    141: { name: 'Galarian Meowth', id: 19792, tw: 20029, hk: 19731 },
    142: { name: 'Gholdengo', id: 19793, tw: 20030, hk: 19732 },
    143: { name: 'Kommo-o', id: 19878, tw: 20206, hk: 19895 },
    144: { name: 'Meowth', id: 19794, tw: 20031, hk: 19733 },
    145: { name: 'Hisuian Zorua', id: 19796, tw: 20033, hk: 19735 },
    146: { name: 'Maushold', id: 19797, tw: 20034, hk: 19736 },
    148: { name: 'Greninja ex', id: 19799, tw: 20036, hk: 19738 },
  };
  const LOCALIZED_BASIC_ENERGY_IDS = {
    grass: { id: 19838, tw: 20073, hk: 19775 },
    fire: { id: 19839, tw: 20074, hk: 19776 },
    water: { id: 19840, tw: 20075, hk: 19777 },
    lightning: { id: 19841, tw: 20076, hk: 19778 },
    psychic: { id: 19842, tw: 20077, hk: 19779 },
    fighting: { id: 19843, tw: 20078, hk: 19780 },
    darkness: { id: 19844, tw: 20079, hk: 19781 },
    metal: { id: 19845, tw: 20080, hk: 19782 }
  };
  const REGIONAL_PRODUCT_NAMES = new Map([
    ['DLR', /\bdelta reign\b/]
  ]);
  const BASIC_ENERGY_SET_CODES = new Set(['SVE', 'MEE']);
  const JAPANESE_BASIC_ENERGY_NAMES = {
    G: '基本草エネルギー', R: '基本炎エネルギー', W: '基本水エネルギー',
    L: '基本雷エネルギー', P: '基本超エネルギー', F: '基本闘エネルギー',
    D: '基本悪エネルギー', M: '基本鋼エネルギー', Y: '基本フェアリーエネルギー'
  };
  const JAPANESE_CARD_FIELDS = [
    'deck_pke', 'deck_gds', 'deck_tool', 'deck_tech', 'deck_sup', 'deck_sta', 'deck_ene'
  ];
  const JAPANESE_TRAINER_FIELDS = {
    20: 'deck_sup', 21: 'deck_sup', 43: 'deck_sup',
    29: 'deck_sta', 44: 'deck_sta', 78: 'deck_sta',
    27: 'deck_tool', 28: 'deck_tool', 41: 'deck_tool', 49: 'deck_tool',
    23: 'deck_tech'
  };
  const REGION_NAMES = Object.freeze({
    sg: 'Singapore', my: 'Malaysia', ph: 'Philippines', 'hk-en': 'Hong Kong (English)',
    hk: 'Hong Kong', tw: 'Taiwan', th: 'Thailand', id: 'Indonesia', jp: 'Japan'
  });

  const catalogCache = new Map();
  const importedIds = new Set();
  let lastEditGuardAt = 0;

  const css = `
    #ltt-launcher {
      display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
      max-width: 1180px; margin: 12px auto; padding: 12px 16px;
      background: #fff; border: 2px solid #3154a5; border-radius: 10px;
      box-sizing: border-box; color: #222; font-family: inherit;
    }
    #ltt-launcher strong { color: #1f3c88; }
    #ltt-launcher .ltt-spacer { flex: 1; }
    #ltt-launcher button, #ltt-modal button {
      border: 0; border-radius: 7px; padding: 9px 14px; cursor: pointer;
      font: 700 14px/1.2 inherit; background: #3154a5; color: #fff;
    }
    #ltt-launcher button.ltt-secondary, #ltt-modal button.ltt-secondary {
      background: #e9edf7; color: #24355f;
    }
    #ltt-overlay {
      display: none; position: fixed; inset: 0; z-index: 100000;
      background: rgba(11, 20, 39, .72); padding: 24px; overflow: auto;
      box-sizing: border-box;
    }
    #ltt-modal {
      width: min(760px, 100%); margin: 3vh auto; padding: 22px;
      border-radius: 12px; background: #fff; color: #20242c;
      box-shadow: 0 18px 60px rgba(0, 0, 0, .35); box-sizing: border-box;
      font-family: inherit;
    }
    #ltt-modal h2 { margin: 0 0 8px; font-size: 24px; }
    #ltt-modal p { margin: 7px 0 14px; line-height: 1.45; }
    #ltt-input {
      width: 100%; min-height: 330px; resize: vertical; box-sizing: border-box;
      padding: 12px; border: 1px solid #aab2c2; border-radius: 7px;
      font: 13px/1.45 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    #ltt-actions { display: flex; gap: 9px; flex-wrap: wrap; margin-top: 12px; }
    #ltt-actions button:disabled { opacity: .55; cursor: wait; }
    #ltt-status {
      display: none; margin-top: 14px; padding: 11px 13px; border-radius: 7px;
      white-space: pre-wrap; font: 13px/1.45 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      max-height: 230px; overflow: auto;
    }
    #ltt-status.info { display: block; background: #eef4ff; color: #183766; }
    #ltt-status.ok { display: block; background: #eaf7ee; color: #185b2c; }
    #ltt-status.error { display: block; background: #fff0f0; color: #8b1e1e; }
    .ltt-imported-card { cursor: pointer; }
    .ltt-imported-card:hover { outline: 3px solid #3154a5; outline-offset: -3px; }
    @media (max-width: 768px) {
      #ltt-overlay { padding: 8px; }
      #ltt-modal { margin: 1vh auto; padding: 16px; }
      #ltt-input { min-height: 280px; }
    }
  `;

  function getLocale() {
    if (typeof location === 'undefined') return 'sg';
    if (location.hostname === 'www.pokemon-card.com') return 'jp';
    return location.pathname.split('/')[1] || 'sg';
  }

  function isSupportedLocale(locale = getLocale()) {
    return locale === 'jp' || INTERNATIONAL_ENGLISH_LOCALES.has(locale) || LOCALIZED_CELEBRATION_PRODUCTS.has(locale);
  }

  function unsupportedRegionMessage(locale = getLocale()) {
    const region = REGION_NAMES[locale] || locale.toUpperCase();
    return `${region} uses a localized card catalog that cannot reliably resolve English Limitless set codes. ` +
      'The importer is disabled on this page; the official deck builder remains available.';
  }

  function getNativeProductCodes() {
    if (typeof document === 'undefined') return new Map();
    return new Map(
      [...document.querySelectorAll('.checkProduct')]
        .map((input) => String(input.value || '').trim())
        .filter(Boolean)
        .map((code) => [code.toUpperCase(), code])
    );
  }

  function resolveRegionalProductCode(setCode) {
    const productName = REGIONAL_PRODUCT_NAMES.get(setCode);
    if (!productName || typeof document === 'undefined') return null;

    // Read the submitted value from the region's product filter. Product names
    // can include a series prefix, so match the expansion name within the label.
    const codes = new Set();
    for (const input of document.querySelectorAll('.checkProduct')) {
      const code = String(input.value || '').trim();
      if (code && [...(input.labels || [])].some((label) => productName.test(normalizeName(label.textContent)))) {
        codes.add(code);
      }
    }
    return codes.size === 1 ? codes.values().next().value : null;
  }

  function resolveProductCode(setCode, locale = getLocale()) {
    const code = setCode.toUpperCase();
    if (locale === 'jp') return code;
    const localizedProduct = LOCALIZED_CELEBRATION_PRODUCTS.get(locale);
    if (localizedProduct) {
      return code === '30C' || BASIC_ENERGY_SET_CODES.has(code) ? localizedProduct : null;
    }
    const nativeCodes = getNativeProductCodes();
    const direct = nativeCodes.get(code);
    if (direct) return direct;

    const mapped = SET_CODES[code];
    if (!mapped) return isSupportedLocale(locale) ? resolveRegionalProductCode(code) : null;
    const mappedNative = nativeCodes.get(mapped.toUpperCase());
    if (mappedNative) return mappedNative;

    // SG, MY, PH and HK-EN share the international English product catalog.
    // Keeping this fallback also makes the importer work while product filters
    // are not present in the DOM yet.
    return INTERNATIONAL_ENGLISH_LOCALES.has(locale) ? mapped : null;
  }

  function regionMessage() {
    const locale = getLocale();
    const region = REGION_NAMES[locale] || locale.toUpperCase();
    if (locale === 'jp') return 'Detected region: Japan.';
    if (INTERNATIONAL_ENGLISH_LOCALES.has(locale)) {
      return `Detected region: ${region}. International Limitless set codes are supported.`;
    }
    return `Detected region: ${region}. Import supports verified 30th Celebration (30C) printings and basic Energy.`;
  }

  function modalHtml() {
    const copyHint = japaneseBuilder
      ? 'Select <strong>Japanese</strong> on the Limitless deck page and use <strong>Copy to Clipboard</strong>.'
      : 'Paste the list copied with <strong>Share → Copy as Text</strong>.';
    const example = japaneseBuilder
      ? '2 メガルカリオZex M7 57&#10;1 ファイトアリーナ M7 78'
      : 'Pokémon: 16&#10;3 Eevee ex PRE 75&#10;2 Dunsparce JTG 120&#10;&#10;Trainer: 15&#10;3 Crispin SCR 133&#10;...';
    return `
    <div id="ltt-overlay" role="dialog" aria-modal="true" aria-labelledby="ltt-title">
      <div id="ltt-modal">
        <h2 id="ltt-title">Import from Limitless</h2>
        <p>${copyHint} Cards are matched by set and collector number against the official regional catalog.</p>
        <p><strong>${regionMessage()}</strong></p>
        <textarea id="ltt-input" spellcheck="false" placeholder="${example}"></textarea>
        <div id="ltt-actions">
          <button type="button" id="ltt-import">Resolve and import</button>
          <button type="button" id="ltt-close" class="ltt-secondary">Close</button>
        </div>
        <div id="ltt-status" aria-live="polite"></div>
      </div>
    </div>
  `;
  }

  function unsupportedModalHtml() {
    return `
    <div id="ltt-overlay" role="dialog" aria-modal="true" aria-labelledby="ltt-title" style="display: block;">
      <div id="ltt-modal">
        <h2 id="ltt-title">Limitless importer unavailable</h2>
        <p><strong>${unsupportedRegionMessage()}</strong></p>
        <p>For international English catalog support, use the Singapore, Malaysia, Philippines, or Hong Kong English website.</p>
        <p><a href="https://github.com/dgallitelli/asia-pokemon-card-deck-builder-assistant/issues" target="_blank" rel="noopener noreferrer">View compatibility details on GitHub</a></p>
        <div id="ltt-actions">
          <button type="button" id="ltt-close" class="ltt-secondary">Continue to deck builder</button>
        </div>
      </div>
    </div>
  `;
  }

  function installUnsupportedNotice() {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    document.body.insertAdjacentHTML('beforeend', unsupportedModalHtml());
    document.body.style.overflow = 'hidden';

    document.getElementById('ltt-close').addEventListener('click', closeModal);
    document.getElementById('ltt-overlay').addEventListener('click', (event) => {
      if (event.target.id === 'ltt-overlay') closeModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isModalOpen()) closeModal();
    });
  }

  function installUi() {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    const launcher = document.createElement('div');
    launcher.id = 'ltt-launcher';
    launcher.innerHTML = `
      <strong>Limitless importer</strong>
      <span>Paste a complete deck list instead of adding cards one by one.</span>
      <span class="ltt-spacer"></span>
      <button type="button" id="ltt-open">Import deck</button>
      ${japaneseBuilder ? '' : '<button type="button" id="ltt-clear" class="ltt-secondary">Clear imported deck</button>'}
    `;

    if (japaneseBuilder) document.getElementById('inputArea').before(launcher);
    else (document.querySelector('main.content') || document.querySelector('main')).prepend(launcher);
    document.body.insertAdjacentHTML('beforeend', modalHtml());

    document.getElementById('ltt-open').addEventListener('click', openModal);
    document.getElementById('ltt-close').addEventListener('click', closeModal);
    document.getElementById('ltt-clear')?.addEventListener('click', clearImportedDeck);
    document.getElementById('ltt-import').addEventListener('click', importDeck);
    document.getElementById('ltt-overlay').addEventListener('click', (event) => {
      if (event.target.id === 'ltt-overlay') closeModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isModalOpen()) closeModal();
    });

    if (japaneseBuilder) return;

    // The official page deliberately disables Enter in the search field.
    // A capture listener runs before that handler and restores normal behavior.
    const searchInput = document.getElementById('freeword');
    searchInput?.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      document.getElementById('searchCardButton')?.click();
    }, true);

    // The official editor keeps private counters that cannot be updated by an
    // external userscript. Prevent mixing native additions into an imported
    // deck; quantities remain editable by clicking the imported cards.
    const resultContainer = document.getElementById('searchResultZoneCardContainer');
    ['click', 'dragstart', 'touchstart'].forEach((eventName) => {
      resultContainer?.addEventListener(eventName, guardNativeEdit, true);
    });
    document.getElementById('decklistZone')?.addEventListener('drop', guardNativeEdit, true);
  }

  function guardNativeEdit(event) {
    if (!importedIds.size) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const now = Date.now();
    if (now - lastEditGuardAt < 1000) return;
    lastEditGuardAt = now;
    window.alert('To add or replace cards, edit the pasted list and import it again. You can change quantities by clicking cards in the imported deck.');
  }

  function isModalOpen() {
    return document.getElementById('ltt-overlay').style.display === 'block';
  }

  function openModal() {
    document.getElementById('ltt-overlay').style.display = 'block';
    document.body.style.overflow = 'hidden';
    document.getElementById('ltt-input').focus();
  }

  function closeModal() {
    document.getElementById('ltt-overlay').style.display = 'none';
    document.body.style.overflow = '';
  }

  function setStatus(kind, message) {
    const status = document.getElementById('ltt-status');
    status.className = kind;
    status.textContent = message;
  }

  function setBusy(busy) {
    const button = document.getElementById('ltt-import');
    button.disabled = busy;
    button.textContent = busy ? 'Resolving…' : 'Resolve and import';
  }

  function normalizeName(value) {
    return value
      .normalize('NFKD')
      .replace(/[‘’´`]/g, "'")
      .replace(/[–—]/g, '-')
      .replace(/\s+/g, ' ')
      .trim()
      .toLocaleLowerCase('en');
  }

  function normalizeBasicEnergyName(value) {
    return normalizeName(value)
      .replace(/^basic\s+/, '')
      .replace(/\s+energy$/, '')
      .trim();
  }

  function parseDeckList(raw, locale = getLocale()) {
    const cards = [];
    const errors = [];
    const ignoredPatterns = [
      /^(pok[eé]mon|trainer|energy|total cards?)\s*:/i,
      /^(pok[eé]mon|trainer|energy)\s*\(\d+\)\s*$/i,
      /^deck\s*$/i
    ];

    raw.split(/\r?\n/).forEach((originalLine, index) => {
      const line = originalLine.trim();
      if (!line || ignoredPatterns.some((pattern) => pattern.test(line))) return;

      const match = line.match(/^(\d+)\s+(.+?)\s+([A-Za-z0-9.\-]+)\s+([A-Za-z]*\d+[A-Za-z]*|[A-Za-z])$/);
      if (!match) {
        errors.push(`Line ${index + 1}: cannot parse “${line}”`);
        return;
      }

      const count = Number(match[1]);
      const name = match[2].trim();
      const setCode = match[3].toUpperCase();
      const collector = match[4].toUpperCase();
      if (/^[A-Z]$/.test(collector) &&
          (locale !== 'jp' || JAPANESE_BASIC_ENERGY_NAMES[collector] !== name)) {
        errors.push(`Line ${index + 1}: cannot parse “${line}”`);
        return;
      }
      const productCode = resolveProductCode(setCode, locale);

      if (!Number.isInteger(count) || count < 1 || count > 60) {
        errors.push(`Line ${index + 1}: invalid quantity ${match[1]}`);
      } else if (!productCode) {
        errors.push(`Line ${index + 1}: set code ${setCode} is not available for the ${locale} catalog`);
      } else {
        cards.push({ count, name, setCode, productCode, collector, line: index + 1 });
      }
    });

    if (!cards.length && !errors.length) errors.push('No cards found. Paste a Limitless or PTCGL text list.');
    return { cards, errors };
  }

  function decodeJsString(value) {
    return value
      .replace(/\\'/g, "'")
      .replace(/\\\\/g, '\\')
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r');
  }

  function parseCatalogHtml(view) {
    const cards = [];
    const seen = new Set();
    const dom = new DOMParser().parseFromString(view, 'text/html');

    dom.querySelectorAll('.card[data-card-id]').forEach((element) => {
      const id = element.dataset.cardId;
      if (seen.has(id)) return;
      seen.add(id);
      cards.push({
        id,
        name: element.dataset.cardName,
        image: element.querySelector('img')?.dataset.original || element.querySelector('img')?.src || '',
        legendary: element.dataset.legendaryFlg || '0'
      });
    });

    const scriptPattern = /cardList\.push\(\{\s*imgFileSrc:\s*'((?:\\.|[^'])*)',\s*cardId:\s*'(\d+)',\s*cardName:\s*'((?:\\.|[^'])*)',\s*legendaryFlg:\s*'([^']*)'/g;
    let match;
    while ((match = scriptPattern.exec(view)) !== null) {
      const id = match[2];
      if (seen.has(id)) continue;
      seen.add(id);
      cards.push({
        id,
        name: decodeJsString(match[3]),
        image: decodeJsString(match[1]),
        legendary: match[4]
      });
    }

    return cards;
  }

  async function fetchCatalog(productCode) {
    if (catalogCache.has(productCode)) return catalogCache.get(productCode);

    const body = new URLSearchParams({
      freeword: '',
      cardType: 'all',
      formProduct: productCode,
      formProductIds: '',
      formDeckList: ''
    });

    const locale = getLocale();
    const response = await fetch(`/${locale}/deck-build/search_card/`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body
    });

    if (!response.ok) throw new Error(`Catalog request failed (${response.status}) for ${productCode}`);
    const payload = await response.json();
    const catalog = parseCatalogHtml(payload.view || '');
    if (!catalog.length) throw new Error(`No cards returned for ${productCode}`);
    catalogCache.set(productCode, catalog);
    return catalog;
  }

  function collectorNumber(value) {
    const match = String(value).match(/(\d+)/);
    return match ? Number(match[1]) : NaN;
  }

  async function fetchJapaneseCatalog(path, parameters) {
    const response = await fetch(`/deck/${path}?${new URLSearchParams(parameters)}`, { credentials: 'same-origin' });
    if (!response.ok) throw new Error(`Japanese catalog request failed (HTTP ${response.status}).`);
    return response.json();
  }

  function normalizeJapaneseCollector(value) {
    return String(value).split('/')[0].trim().toUpperCase().replace(/^([A-Z]*)0+(?=\d)/, '$1');
  }

  async function resolveJapanesePrinting(entry, request) {
    const expectedName = normalizeName(entry.name);
    const expectedNumber = normalizeJapaneseCollector(entry.collector);
    const energyName = JAPANESE_BASIC_ENERGY_NAMES[entry.collector];
    let pages = 1;
    for (let page = 1; page <= pages; page++) {
      const results = await request('deckCardSearch.php', {
        keyword: entry.name, regulation_deck_itm: 'all', sm_and_keyword: 'true', page
      });
      if (Number(results.result) !== 1 || !Array.isArray(results.cardList)) {
        throw new Error('The Japanese catalog could not complete the card search.');
      }
      pages = Number(results.maxPage) || 1;

      for (const candidate of results.cardList) {
        const name = candidate.cardNameAltText ?? candidate.cardNameViewText ?? '';
        const code = candidate.cardThumbFile?.split('/').at(-2)?.toUpperCase();
        if (code !== entry.productCode || normalizeName(name) !== expectedName) continue;

        const card = await request('deckThumbsImage.php', { cardID: candidate.cardID });
        if (Number(card.result) !== 1 || String(card.cardID) !== String(candidate.cardID)) {
          throw new Error('The Japanese catalog could not load a card.');
        }
        const officialName = normalizeName(card.cardName ?? '').replace(/\s*\(ace spec\)$/, '');
        const matchesNumber = energyName
          ? entry.name === energyName && String(card.cardCategory) === '3'
          : normalizeJapaneseCollector(card.collectionCode) === expectedNumber;
        if (card.blockCode?.toUpperCase() === entry.productCode && officialName === expectedName && matchesNumber) {
          return { ...entry, id: String(card.cardID), native: card };
        }
      }
    }
    throw new Error(`Line ${entry.line}: no verified Japanese printing for ${entry.name} ${entry.setCode} ${entry.collector}.`);
  }

  async function resolveJapaneseDeck(entries, fetchCatalogData = fetchJapaneseCatalog) {
    const requests = new Map();
    function request(path, parameters) {
      const key = `${path}?${new URLSearchParams(parameters)}`;
      if (!requests.has(key)) requests.set(key, fetchCatalogData(path, parameters));
      return requests.get(key);
    }

    const cards = [];
    // Limit parallel searches. Each line can also require multiple card-detail requests.
    for (let offset = 0; offset < entries.length; offset += 4) {
      const batch = await Promise.all(entries.slice(offset, offset + 4).map((entry) => resolveJapanesePrinting(entry, request)));
      cards.push(...batch);
    }
    return { cards: mergePrintings(cards), warnings: [] };
  }

  function resolveCelebrationCard(entry, catalog) {
    const number = Number(entry.collector);
    if (!/^\d+$/.test(entry.collector) || number < 1 || number > 158) {
      throw new Error(`Line ${entry.line}: unsupported 30C collector number ${entry.collector}`);
    }

    // The 30th product mixes reprints and numbered cards in display order.
    // The official IDs are consecutive within 001–128 and 129–158.
    const id = number <= 128 ? 25910 + (number - 1) : 26581 + (number - 129);
    const card = catalog.find((candidate) => candidate.id === String(id));
    if (!card || normalizeName(card.name) !== normalizeName(entry.name)) {
      throw new Error(`Line ${entry.line}: could not verify ${entry.name} 30C ${entry.collector} in the official catalog`);
    }
    return { card, warnings: [] };
  }

  function resolveLocalizedCard(entry, catalog, locale) {
    let id;
    if (BASIC_ENERGY_SET_CODES.has(entry.setCode)) {
      const energy = normalizeBasicEnergyName(entry.name);
      id = LOCALIZED_BASIC_ENERGY_IDS[energy]?.[locale];
    } else if (entry.setCode === '30C' && /^\d+$/.test(entry.collector)) {
      const printing = LOCALIZED_CELEBRATION_PRINTINGS[Number(entry.collector)];
      if (printing && normalizeName(printing.name) === normalizeName(entry.name)) {
        id = printing[locale];
      }
    }

    const card = catalog.find((candidate) => candidate.id === String(id));
    if (!card) {
      throw new Error(`Line ${entry.line}: no verified local printing for ${entry.name} ${entry.setCode} ${entry.collector} in ${REGION_NAMES[locale]}.`);
    }
    return { card, warnings: [] };
  }

  function resolveCard(entry, catalog, locale = getLocale()) {
    if (LOCALIZED_CELEBRATION_PRODUCTS.has(locale)) return resolveLocalizedCard(entry, catalog, locale);
    if (entry.setCode === '30C') return resolveCelebrationCard(entry, catalog);

    const number = collectorNumber(entry.collector);
    const exactNameMatches = catalog.filter((card) => normalizeName(card.name) === normalizeName(entry.name));
    const warnings = [];

    // Limitless and the Asia site number their basic-energy products differently.
    // Match the energy type instead (e.g. "Darkness"), never the array position.
    if (BASIC_ENERGY_SET_CODES.has(entry.setCode) || entry.productCode.startsWith('Basic Energy')) {
      const energyType = normalizeBasicEnergyName(entry.name);
      const energyMatches = catalog.filter(
        (card) => normalizeBasicEnergyName(card.name) === energyType
      );
      if (energyMatches.length === 1) return { card: energyMatches[0], warnings };
      throw new Error(`Line ${entry.line}: could not uniquely match basic ${energyType} Energy`);
    }

    // Numbered expansions on the SG site are returned in collector-number order.
    const byNumber = Number.isInteger(number) && number > 0 ? catalog[number - 1] : null;
    if (byNumber) {
      if (normalizeName(byNumber.name) === normalizeName(entry.name)) return { card: byNumber, warnings };

      // Promo products can have gaps. When the collector-position candidate
      // disagrees but the name has one unique match, the name is safer.
      if (exactNameMatches.length === 1) {
        warnings.push(
          `Line ${entry.line}: ${entry.setCode} numbering differs on the official site; ` +
          `matched “${entry.name}” uniquely by name.`
        );
        return { card: exactNameMatches[0], warnings };
      }

      warnings.push(
        `Line ${entry.line}: ${entry.setCode} ${entry.collector} is “${byNumber.name}” on the official site, ` +
        `while the pasted list says “${entry.name}”. Selected the official set/number.`
      );
      return { card: byNumber, warnings };
    }

    // Promos and some energy products can contain gaps in their printed numbers.
    if (exactNameMatches.length === 1) {
      warnings.push(`Line ${entry.line}: matched “${entry.name}” by name because collector number ${entry.collector} was unavailable.`);
      return { card: exactNameMatches[0], warnings };
    }
    if (exactNameMatches.length > 1) {
      throw new Error(
        `Line ${entry.line}: “${entry.name}” has ${exactNameMatches.length} possible matches in ${entry.setCode}; ` +
        `the collector number ${entry.collector} could not disambiguate them.`
      );
    }
    throw new Error(`Line ${entry.line}: could not find ${entry.count}× ${entry.name} ${entry.setCode} ${entry.collector}`);
  }

  async function resolveDeck(entries) {
    const productCodes = [...new Set(entries.map((entry) => entry.productCode))];
    setStatus('info', `Loading ${productCodes.length} official expansion catalog${productCodes.length === 1 ? '' : 's'}…`);

    const catalogs = new Map();
    const results = await Promise.allSettled(
      productCodes.map(async (code) => [code, await fetchCatalog(code)])
    );
    const loadErrors = [];
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') catalogs.set(...result.value);
      else loadErrors.push(`${productCodes[index]}: ${result.reason?.message || result.reason}`);
    });
    if (loadErrors.length) throw new Error(loadErrors.join('\n'));

    const warnings = [];
    const resolved = entries.map((entry) => {
      const result = resolveCard(entry, catalogs.get(entry.productCode));
      warnings.push(...result.warnings);
      return { ...entry, ...result.card };
    });
    return { cards: mergePrintings(resolved), warnings };
  }

  function mergePrintings(cards) {
    const merged = new Map();
    cards.forEach((entry) => {
      if (merged.has(entry.id)) merged.get(entry.id).count += entry.count;
      else merged.set(entry.id, { ...entry });
    });
    return [...merged.values()];
  }

  function readJapaneseDeck() {
    const editor = window.PCGDECK;
    const fields = [...JAPANESE_CARD_FIELDS, 'deck_ajs', 'saveDeckID'].map((id) => document.getElementById(id));
    if (typeof editor?.cardTableViewCall !== 'function' || typeof editor.setCookieCall !== 'function' ||
        fields.some((field) => !field)) {
      throw new Error('The Japanese deck editor is unavailable. Reload the page and try again.');
    }
    return { editor, fields, values: fields.map((field) => field.value) };
  }

  function japaneseDeckField(card) {
    switch (String(card.cardCategory)) {
      case '1': return 'deck_pke';
      case '2': return JAPANESE_TRAINER_FIELDS[card.cardSubCategory] ?? 'deck_gds';
      case '3': return 'deck_ene';
      default: throw new Error(`The Japanese editor does not recognize the category for ${card.cardName}.`);
    }
  }

  function renderJapaneseDeck(cards, { editor, fields, values }) {
    if (fields.some((field, index) => field.value !== values[index])) {
      throw new Error('The deck changed while the cards were being resolved. Start the import again.');
    }

    const groups = new Map(JAPANESE_CARD_FIELDS.map((id) => [id, []]));
    const names = Object.assign([], editor.searchItemName);
    const displayNames = Object.assign([], editor.searchItemNameAlt);
    const images = Object.assign([], editor.searchItemCardPict);
    for (const { id, count, native } of cards) {
      const field = japaneseDeckField(native);
      groups.get(field).push(`${id}_${count}_1`);
      names[id] = field === 'deck_pke' && native.collectionCode
        ? `${native.cardNameReplace}(${native.blockCode} ${native.collectionCode})`
        : native.cardNameReplace;
      displayNames[id] = native.cardName;
      images[id] = native.thumbsPath;
    }

    // The Japanese editor renders and persists its hidden form fields itself.
    // Feed the same data as its native card picker, then redraw once.
    const previous = {
      searchItemName: editor.searchItemName,
      searchItemNameAlt: editor.searchItemNameAlt,
      searchItemCardPict: editor.searchItemCardPict,
      appendTargetID: editor.appendTargetID,
      errListBlue: editor.errListBlue,
      errListRed: editor.errListRed
    };
    try {
      Object.assign(editor, {
        searchItemName: names, searchItemNameAlt: displayNames, searchItemCardPict: images,
        appendTargetID: '', errListBlue: [], errListRed: []
      });
      fields.forEach((field) => { field.value = groups.get(field.id)?.join('-') ?? ''; });
      editor.cardTableViewCall(1);
    } catch (error) {
      Object.assign(editor, previous);
      fields.forEach((field, index) => { field.value = values[index]; });
      fields.forEach((field) => editor.setCookieCall(field.id));
      editor.cardTableViewCall(0);
      throw error;
    }
  }

  function getCurrentDeckCount() {
    return [...document.querySelectorAll('#decklistZoneCardContainer > .card .cardCount')]
      .reduce((sum, element) => sum + (Number(element.textContent) || 0), 0);
  }

  function renderDeck(cards) {
    const container = document.getElementById('decklistZoneCardContainer');
    container.replaceChildren();
    container.classList.toggle('empty', cards.length === 0);
    importedIds.clear();

    cards.forEach((card) => {
      const element = document.createElement('div');
      element.className = 'card deckCard ltt-imported-card';
      element.id = card.id;
      element.dataset.cardId = card.id;
      element.dataset.cardName = card.name;
      element.dataset.legendaryFlg = card.legendary || '0';
      element.title = `${card.count}× ${card.name} — click to change quantity`;

      const link = document.createElement('a');
      link.href = 'javascript:void(0);';
      const image = document.createElement('img');
      image.className = 'cardImage';
      image.src = card.image;
      image.alt = card.name;
      link.appendChild(image);

      const count = document.createElement('div');
      count.className = 'cardCount';
      count.textContent = String(card.count);
      element.append(link, count);
      element.addEventListener('click', () => editImportedCard(element));
      container.appendChild(element);
      importedIds.add(card.id);
    });

    syncDeckFields();
  }

  function editImportedCard(element) {
    const oldCount = Number(element.querySelector('.cardCount').textContent);
    const answer = window.prompt(
      `Quantity for ${element.dataset.cardName} (0 removes it):`,
      String(oldCount)
    );
    if (answer === null) return;
    const count = Number(answer);
    if (!Number.isInteger(count) || count < 0 || count > 60) {
      window.alert('Enter a whole number from 0 to 60.');
      return;
    }
    if (count === 0) {
      importedIds.delete(element.dataset.cardId);
      element.remove();
    } else {
      element.querySelector('.cardCount').textContent = String(count);
      element.title = `${count}× ${element.dataset.cardName} — click to change quantity`;
    }
    syncDeckFields();
  }

  function currentDeckData() {
    return [...document.querySelectorAll('#decklistZoneCardContainer > .card')].map((card) => ({
      cardId: card.dataset.cardId,
      cardName: card.dataset.cardName,
      count: card.querySelector('.cardCount')?.textContent || '0'
    }));
  }

  function syncDeckFields() {
    const data = currentDeckData();
    const total = data.reduce((sum, card) => sum + Number(card.count), 0);
    const container = document.getElementById('decklistZoneCardContainer');
    container.classList.toggle('empty', data.length === 0);
    document.getElementById('deckCount').textContent = String(total).padStart(2, '0');
    document.getElementById('formDeckList').value = JSON.stringify(data);
    document.getElementById('deckData').value = JSON.stringify(data);
  }

  function clearImportedDeck() {
    if (!importedIds.size) return;
    if (!window.confirm('Remove all cards imported by the Limitless importer?')) return;
    renderDeck([]);
  }

  async function importDeck() {
    const parsed = parseDeckList(document.getElementById('ltt-input').value);
    if (parsed.errors.length) {
      setStatus('error', parsed.errors.join('\n'));
      return;
    }

    const total = parsed.cards.reduce((sum, card) => sum + card.count, 0);
    if (total > 60) {
      setStatus('error', `The pasted list contains ${total} cards; the deck limit is 60.`);
      return;
    }

    setBusy(true);
    try {
      const japaneseDeck = japaneseBuilder ? readJapaneseDeck() : null;
      const currentCount = japaneseDeck
        ? japaneseDeck.values.slice(0, JAPANESE_CARD_FIELDS.length).flatMap((value) => value.split('-'))
          .reduce((sum, value) => sum + (Number(value.split('_')[1]) || 0), 0)
        : getCurrentDeckCount();
      const hasAdjustments = japaneseDeck?.values[JAPANESE_CARD_FIELDS.length];
      if ((currentCount || hasAdjustments) && !window.confirm(`Replace the current ${currentCount}-card deck?`)) return;

      if (japaneseDeck) setStatus('info', 'Searching the official Japanese catalog…');
      const result = japaneseDeck ? await resolveJapaneseDeck(parsed.cards) : await resolveDeck(parsed.cards);
      if (japaneseDeck) renderJapaneseDeck(result.cards, japaneseDeck);
      else renderDeck(result.cards);
      const summary = [
        `Imported ${total}/60 cards across ${result.cards.length} distinct printings.`,
        japaneseDeck
          ? 'Review the cards in the native editor. Use レギュレーションチェック to check the deck before registering it.'
          : 'Review the card images, then use “Check Format” and “Issue Deck Code”.'
      ];
      if (!japaneseDeck) {
        summary.push('To change cards, edit the pasted list and import again; click an imported card to change only its quantity.');
      }
      if (total !== 60) summary.push(`Warning: the list has ${total} cards, not 60.`);
      if (result.warnings.length) summary.push('', 'Warnings:', ...result.warnings.map((warning) => `• ${warning}`));
      setStatus(result.warnings.length || total !== 60 ? 'info' : 'ok', summary.join('\n'));
    } catch (error) {
      setStatus('error', `Import stopped; the current deck was not changed.\n${error.message || error}`);
    } finally {
      setBusy(false);
    }
  }

  if (testMode) {
    module.exports = {
      SET_CODES,
      INTERNATIONAL_ENGLISH_LOCALES,
      getLocale,
      isSupportedLocale,
      unsupportedRegionMessage,
      getNativeProductCodes,
      resolveProductCode,
      normalizeName,
      normalizeBasicEnergyName,
      parseDeckList,
      collectorNumber,
      resolveCard,
      resolveJapaneseDeck
    };
    return;
  }

  if (isSupportedLocale()) installUi();
  else installUnsupportedNotice();
})();
