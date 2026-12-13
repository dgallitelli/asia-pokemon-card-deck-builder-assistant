# Pokémon TCG Asia Deck Builder Assistant

Paste a Limitless deck list into the official Pokémon TCG deck builder for your region. The assistant looks up the printings and fills the editor with the right quantities. It supports Japanese Limitless lists in Japan and English Limitless lists or compatible Pokémon TCG Live exports in the supported Asia catalogs.

**[Install the userscript](https://raw.githubusercontent.com/dgallitelli/asia-pokemon-card-deck-builder-assistant/main/limitless-to-trainers.user.js)** · [Find your regional builder](#supported-regions) · [See how to import](#import-a-deck)

## Get started

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your desktop browser.
2. In Chrome, open `chrome://extensions`, find Tampermonkey, and turn on **Allow user scripts** in **Details**. If the option is unavailable, check that **Developer mode** is enabled.
3. Open the [userscript installation page](https://raw.githubusercontent.com/dgallitelli/asia-pokemon-card-deck-builder-assistant/main/limitless-to-trainers.user.js) and select **Install** in Tampermonkey.
4. Open or reload your regional builder. Look for the **Limitless importer** bar above the editor.

## Import a deck

1. In Limitless, open a deck and copy its text. In the deck builder, use **Share → Copy as Text**. On a deck list page, use **Copy to Clipboard**. For Japan, select **Japanese** before copying.
2. In the official builder, select **Import deck**, paste the list, and choose **Resolve and import**.
3. Review the cards and any warnings. Use **Check Format** and **Issue Deck Code** on the Asia sites. In Japan, use **レギュレーションチェック** to check the deck before registering it.

Each card line includes the quantity, name, set code, and collector number. For example, `2 Greninja ex 30C 021` adds two copies of that printing in a compatible Asia catalog. In Japan, `2 メガルカリオZex M7 57` adds two copies of the `057/078` Aura Seeker printing.

![Limitless import dialog with a deck list ready to resolve](assets/import-dialog.jpg)

<details>
<summary>See the importer toolbar and an imported deck</summary>

![Limitless importer toolbar above the official deck builder](assets/importer-toolbar.jpg)

![A complete 60-card deck in the Singapore builder after import](assets/imported-deck.jpg)

</details>

## Supported regions

| Official deck builder | Deck list support |
| --- | --- |
| [Japan](https://www.pokemon-card.com/deck/deck.html) | Japanese Limitless lists, including M7 (Aura Seeker) |
| [Singapore](https://asia.pokemon-card.com/sg/deck-build/) | English lists |
| [Malaysia](https://asia.pokemon-card.com/my/deck-build/) | English lists |
| [Philippines](https://asia.pokemon-card.com/ph/deck-build/) | English lists |
| [Hong Kong (English)](https://asia.pokemon-card.com/hk-en/deck-build/) | English lists |
| [Indonesia](https://asia.pokemon-card.com/id/deck-build/) | 80 mapped 30th Celebration printings and Basic Energy |
| [Taiwan](https://asia.pokemon-card.com/tw/deck-build/) | 80 mapped 30th Celebration printings and Basic Energy |
| [Hong Kong (Chinese)](https://asia.pokemon-card.com/hk/deck-build/) | 80 mapped 30th Celebration printings and Basic Energy |
| [Thailand](https://asia.pokemon-card.com/th/deck-build/) | Import unavailable. Dismiss the notice to use the official builder. |

The English catalogs support **30th Celebration (`30C`)**, including numbered printings `001–158`, and **Delta Reign (`DLR`)**. In the three localized catalogs with partial support, Basic Energy from `SVE` and `MEE` lists is matched by type. Additional localized sets are tracked in [issue #2](https://github.com/dgallitelli/asia-pokemon-card-deck-builder-assistant/issues/2).

In Japan, the importer checks the Japanese name, set code, and collector number against the official catalog. Basic Energy can use the type letter from the Limitless export. When multiple official entries share the same name, set, and number, the first catalog match is used. [Example City League deck](https://limitlesstcg.com/decks/list/jp/80593?lang=jp)

## Troubleshooting

- **The Import deck button is missing.** Confirm that the script is enabled in Tampermonkey, check Chrome’s **Allow user scripts** setting, then reload a regional builder from the table above.
- **The importer reports an unsupported set or an unmapped card.** Check the indicated line and your regional catalog. If the import fails, your current deck stays intact.
- **You want to edit an imported deck.** In Japan, use the native editor. On the Asia sites, click an imported card to change its quantity. To add or replace cards on the Asia sites, edit the pasted list and import again so the deck code reflects the cards displayed in the editor.
- **You found a missing or incorrect printing.** Include the region, browser, userscript version, and pasted list or failing lines when you [open an issue](https://github.com/dgallitelli/asia-pokemon-card-deck-builder-assistant/issues/new).

The userscript has no tracking. Card lookups go to the official site you are using.

## Development

Run `npm test` and `npm run check` with Node.js 18 or newer. With Node.js 22 or newer, run `node test/live-regions.js sg my ph hk-en id tw hk jp` to check the English fixture, representative local printings, and the Japanese 60-card fixture against the live catalogs.

When adding a set alias, use the official product code and add a test. For a localized printing, verify its official card ID because collector numbers can differ by region. The English catalog maps `30C` to `30th` and `DLR` to `ME06`. The localized 30th Celebration products are `MA6` in Indonesia and `M6a` in Taiwan and Hong Kong (Chinese).

<details>
<summary>Regional verification</summary>

- On 13 December 2026, a Japanese City League export imported all 60 cards in Chromium, including both M7 entries. The official editor passed the basic deck rules check.
- The live GitHub Actions workflow covers Malaysia, the Philippines, and Japan. [Workflow](https://github.com/dgallitelli/asia-pokemon-card-deck-builder-assistant/actions/workflows/live-region-tests.yml)
- On 11 December 2026, the four English catalogs resolved the 60-card fixture, representative `30C` printings, and `Heracross DLR 001`.
- On 11 December 2026, Indonesia, Taiwan, and Hong Kong (Chinese) resolved a 60-card fixture with both Greninja ex printings, Snorlax, and Water Energy. Chromium also verified that the Thailand notice could be dismissed to access the native editor.
- On 4 September 2026, a manual browser test imported 60 cards in Singapore. A separate quick manual import passed in Hong Kong (English).

</details>

## About

This is an unofficial community project. Pokémon names and imagery belong to their respective owners. The project is released under the [MIT License](LICENSE).

If it saves you time, you can [star the repository](https://github.com/dgallitelli/asia-pokemon-card-deck-builder-assistant) or [support development via PayPal](https://www.paypal.me/DGallit).
