/**
 * @file
 *
 * Records the README's hero film: the File explorer's header button turns on the selection mode, taps tick two
 * files and a folder, the action bar counts them and offers its batch actions, Select all takes the rest, and Done
 * puts the explorer back the way it was.
 *
 * It writes PNG frames and a manifest into `demo-films/select-many/` through `startFilm()`, and
 * `npm run capture:films` then encodes them into `images/films/` with `encode-demo-films`. The frames are ignored by
 * git; the GIF, the MP4 and the poster are committed.
 *
 * Every step is a trusted click on the plugin's real controls, through `clickElement`, and the frame draws a tap
 * where it landed. The film runs on a copy of the demo vault, behind its `01 Selection mode` note, and ends on the
 * frame it began with, so the GIF does not jump when it repeats (`encode-demo-films --loop=fail`).
 *
 * Excluded from `npm run test:integration` by its file name, and routed by file to the `capture-films:desktop`
 * project in `scripts/vitest-config.ts`.
 */

import type { FilmRecorderShotOptions } from '@mnaoumov/obsidian-dev-toolkit/demo-films/film-recorder';
import type { FileExplorerView } from '@obsidian-typings/obsidian-public-latest';

import { startFilm } from '@mnaoumov/obsidian-dev-toolkit/demo-films/film-recorder';
import { join } from 'node:path';
import process from 'node:process';
// Renamed on purpose: a module-scope `sleep` would shadow the Obsidian runtime global the closures call.
import { setTimeout as sleepInNode } from 'node:timers/promises';
import {
  applyObsidianTheme,
  captureObsidianScreenshot,
  evalInObsidian,
  pollInObsidian,
  readPngDimensions
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  beforeAll,
  describe,
  expect,
  it
} from 'vitest';

import {
  areAllLinksResolved,
  reserveCaptionBand
} from '../test-helpers/screenshot-stages.test.helper.ts';

/**
 * A position in CSS pixels from the top left of the frame.
 */
interface TapPoint {
  readonly x: number;
  readonly y: number;
}

/**
 * Where a tap landed and what the explorer shows after it.
 */
interface TapResult {
  /**
   * The action bar's count, or an empty string while the bar is hidden.
   */
  readonly count: string;

  /**
   * The tap's position in CSS pixels, or `null` when nothing was tapped.
   */
  readonly point: null | TapPoint;
}

/**
 * What a tap clicks: a row by its path, or a control of the File explorer by a selector.
 */
interface TapTarget {
  readonly path?: string;
  readonly selector?: string;
}

/**
 * The README film shape: 1200x720 CSS pixels, shown at width 600.
 */
const WIDTH_IN_PIXELS = 1200;
const HEIGHT_IN_PIXELS = 720;

/**
 * The film recorder's caption bar, which the app is laid out above so it hides neither the action bar nor the
 * status-bar count.
 */
const CAPTION_BAR_HEIGHT_IN_PIXELS = 48;

const FILMS_DIRECTORY = join(process.cwd(), 'demo-films');
const FILM_NAME = 'select-many';

const NOTE_PATH = '01 Selection mode.md';
const FOLDER = 'Materials/01 Selection mode';
const EXPANDED_FOLDERS = ['Materials', FOLDER, `${FOLDER}/Fruit basket`];

const WAIT_TIMEOUT_IN_MILLISECONDS = 60_000;
const TEST_TIMEOUT_IN_MILLISECONDS = 600_000;

/**
 * A render settle: a poll can say the state behind a frame has arrived, never that its pixels have.
 */
const SETTLE_DELAY_IN_MILLISECONDS = 1500;

const EXPLORER_WIDTH_IN_PIXELS = 320;

beforeAll(async () => {
  await applyObsidianTheme({ theme: 'dark', vaultPath: vaultPath() });
  await evalInObsidian({
    callback: reserveCaptionBand,
    input: { bandHeightInPixels: CAPTION_BAR_HEIGHT_IN_PIXELS },
    vaultPath: vaultPath()
  });
  await pollInObsidian({
    poll: areAllLinksResolved,
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the metadata cache never resolved every note',
    until: (isResolved: boolean): boolean => isResolved,
    vaultPath: vaultPath()
  });
}, TEST_TIMEOUT_IN_MILLISECONDS);

describe('desktop demo film', () => {
  it('select-many - tick rows, act on them all, then Done', async () => {
    await resetScene();

    const film = await startFilm({ filmsFolder: FILMS_DIRECTORY, name: FILM_NAME, theme: 'dark' });
    const firstCaption = 'The core File explorer, in place';

    await film.shot(await shoot(), { caption: firstCaption, hold: 2 });

    let result = await tap({ selector: '.explorer-multi-select-toggle-button' });
    expect(result.count).not.toBe('');
    await film.shot(await shoot(), { caption: 'Turn on selection mode: a checkbox on every row', hold: 2, ...pointer(result) });

    result = await tap({ path: `${FOLDER}/Apple.md` });
    await film.shot(await shoot(), { caption: 'Tap rows to tick them', hold: 1, ...pointer(result) });

    result = await tap({ path: `${FOLDER}/Cherry.md` });
    await film.shot(await shoot(), { caption: 'Tap rows to tick them', hold: 1, ...pointer(result) });

    result = await tap({ path: `${FOLDER}/Fruit basket` });
    expect(result.count).toBe('2 files, 1 folder');
    await film.shot(await shoot(), { caption: 'Move, bookmark or delete them all from the bar', hold: 3, ...pointer(result) });

    result = await tap({ selector: '[data-action="select-all"]' });
    await film.shot(await shoot(), { caption: 'Select all, invert or clear in one tap', hold: 2, ...pointer(result) });

    result = await tap({ selector: '.explorer-multi-select-action-bar-done' });
    expect(result.count).toBe('');
    await film.shot(await shoot(), { caption: 'Done: the explorer is back as it was', hold: 1.5, ...pointer(result) });

    await resetScene();
    await film.shot(await shoot(), { caption: firstCaption, hold: 0.5 });

    const manifest = await film.finish();
    expect(manifest.frames).toHaveLength(8);
  }, TEST_TIMEOUT_IN_MILLISECONDS);
});

/**
 * Turns a tap into the film's pointer option.
 *
 * @param result - The tap.
 * @returns The pointer option, or nothing when nothing was tapped.
 */
function pointer(result: TapResult): Pick<FilmRecorderShotOptions, 'pointer'> {
  return result.point ? { pointer: { kind: 'tap', x: result.point.x, y: result.point.y } } : {};
}

/**
 * Opens the demo note in a fresh tab, shows only the selection-mode folders, turns the mode off and clears the
 * selection, so the first frame and the last are the same.
 */
async function resetScene(): Promise<void> {
  await pollInObsidian({
    input: { expandedFolders: EXPANDED_FOLDERS, explorerWidthInPixels: EXPLORER_WIDTH_IN_PIXELS, notePath: NOTE_PATH },
    poll({ app, notePath }): boolean {
      const leaf = app.workspace.getLeavesOfType('markdown').find((markdownLeaf) => markdownLeaf.getViewState().state?.['file'] === notePath);
      const previewEl = leaf?.view.containerEl.querySelector('.markdown-preview-view');
      // Until `CodeScript Toolkit` has rendered a button, its fence shows as a plain code block.
      return !!previewEl?.querySelector('h1') && !previewEl.querySelector('code.language-codescript-toolkit-button')
        && !activeDocument.querySelector('.explorer-multi-select-selection-mode');
    },
    async start({ app, expandedFolders, explorerWidthInPixels, lib, notePath }): Promise<void> {
      // The vault switcher would show the harness's generated `temp-vault-XXXXXX` name, and a hovered control's tooltip is no part of the story.
      if (!activeDocument.querySelector(':scope #select-many-film-style')) {
        const style = activeDocument.head.createEl('style', { attr: { id: 'select-many-film-style' } });
        style.textContent = '.workspace-drawer-vault-switcher, .workspace-sidedock-vault-profile { visibility: hidden; } .tooltip { display: none; }';
      }
      // The film runs on a throwaway copy of the demo vault, so the override is left installed for its whole length.
      await lib.useVaultConfig({ values: { showInlineTitle: false } });
      app.updateInlineTitleDisplay();

      const { leftSplit, rightSplit } = app.workspace;
      rightSplit.collapse();
      leftSplit.expand();
      if ('setSize' in leftSplit && typeof leftSplit.setSize === 'function') {
        leftSplit.setSize(explorerWidthInPixels);
      }

      const explorerLeaf = app.workspace.getLeavesOfType('file-explorer')[0];
      if (!explorerLeaf) {
        throw new Error('No File explorer leaf.');
      }
      await explorerLeaf.loadIfDeferred();
      await app.workspace.revealLeaf(explorerLeaf);
      const view = explorerLeaf.view as FileExplorerView;
      if (view.containerEl.hasClass('explorer-multi-select-selection-mode')) {
        app.commands.executeCommandById('explorer-multi-select:toggle-selection-mode');
      }
      view.tree.clearSelectedDoms();
      for (const item of Object.values(view.fileItems)) {
        if ('setCollapsed' in item && item.file.path !== '/') {
          await item.setCollapsed(!expandedFolders.includes(item.file.path));
        }
      }

      const file = app.vault.getFileByPath(notePath);
      if (!file) {
        throw new Error(`The note is missing: ${notePath}`);
      }
      // A fresh tab, so no lit back arrow tells the last frame from the first.
      const previousLeaves = [...app.workspace.getLeavesOfType('markdown'), ...app.workspace.getLeavesOfType('empty')];
      const leaf = app.workspace.getLeaf('tab');
      await leaf.openFile(file, { active: true, state: { mode: 'preview' } });
      for (const previousLeaf of previousLeaves) {
        if (previousLeaf !== leaf) {
          previousLeaf.detach();
        }
      }
      if (activeDocument.activeElement instanceof HTMLElement) {
        activeDocument.activeElement.blur();
      }
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the scene never returned to its first state',
    until: (isReady: boolean): boolean => isReady,
    vaultPath: vaultPath()
  });
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
}

async function shoot(): Promise<Uint8Array> {
  const bytes = await captureObsidianScreenshot({
    heightInPixels: HEIGHT_IN_PIXELS,
    vaultPath: vaultPath(),
    widthInPixels: WIDTH_IN_PIXELS
  });

  expect(readPngDimensions(bytes)).toStrictEqual({
    heightInPixels: HEIGHT_IN_PIXELS,
    widthInPixels: WIDTH_IN_PIXELS
  });

  return bytes;
}

/**
 * Clicks a row or a control of the File explorer with a trusted click, then reads the action bar.
 *
 * @param target - The row's path, or a selector inside the File explorer.
 * @returns Where the click landed and the action bar's count after it.
 */
async function tap(target: TapTarget): Promise<TapResult> {
  const result = await evalInObsidian({
    async callback({ app, lib: { clickElement }, path, selector }): Promise<TapResult> {
      const explorerLeaf = app.workspace.getLeavesOfType('file-explorer')[0];
      if (!explorerLeaf) {
        throw new Error('No File explorer leaf.');
      }
      const view = explorerLeaf.view as FileExplorerView;
      const el = path === '' ? view.containerEl.querySelector(selector) : view.fileItems[path]?.selfEl;
      if (!(el instanceof HTMLElement)) {
        throw new TypeError(`Nothing to tap: ${path === '' ? selector : path}`);
      }
      const rect = el.getBoundingClientRect();
      // A row is tapped on its name, a button in its middle.
      const HALF = 2;
      const ROW_NAME_OFFSET_IN_PIXELS = 60;
      const point = {
        x: Math.round(path ? Math.min(rect.left + ROW_NAME_OFFSET_IN_PIXELS, rect.right) : rect.left + rect.width / HALF),
        y: Math.round(rect.top + rect.height / HALF)
      };
      await clickElement({ element: el });
      // A hovered control leaves its tooltip up, which no frame is about.
      for (const tooltipEl of activeDocument.querySelectorAll('.tooltip')) {
        tooltipEl.detach();
      }
      return { count: '', point };
    },
    input: { path: target.path ?? '', selector: target.selector ?? '' },
    vaultPath: vaultPath()
  });
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);

  const count = await evalInObsidian({
    callback(): string {
      const modeEl = activeDocument.querySelector('.explorer-multi-select-selection-mode');
      const barEl = modeEl?.querySelector(':scope .explorer-multi-select-action-bar-count');
      return barEl?.textContent ?? '';
    },
    vaultPath: vaultPath()
  });

  return { count, point: result.point };
}

function vaultPath(): string {
  return getTemporaryVault().path;
}
