/**
 * @file
 *
 * Produces the mobile screenshots the community-directory listing needs, driving a real Obsidian Mobile on an
 * Android emulator and writing `images/screenshots/screenshot-mobile-N.png`.
 *
 * The mobile half of `screenshots.desktop-capture.integration.test.ts`, staged by the same closures. Selection mode
 * in the left drawer is the first frame, since touch is where core has no multi-select at all. A phone has no
 * status bar, so the desktop's count frame is replaced by core's own menu for the selection, which More opens.
 *
 * Since Obsidian 1.16 the app draws its own bar over the bottom of the drawer, and its menus, natively and outside the
 * page. A page capture shows neither, so every frame is a device screenshot. `obsidian-integration-testing` opens its
 * vaults with that native interface off, so `beforeAll` turns it on in the vault's `app.json` and reloads the page.
 *
 * The caption band covers the bottom of a frame, which is where the native bar is, and CSS cannot lift a native view.
 * So the display itself is made shorter for the run, and the band goes under the picture: see
 * `DISPLAY_HEIGHT_IN_PIXELS`. The AVD is 900x1600, the size the directory asks for: see `SCREENSHOT_AVD_NAME` in
 * `scripts/vitest-config.ts`.
 *
 * Excluded from `npm run test:integration` by its file name: see the `capture-screenshots:android` project in
 * `scripts/vitest-config.ts`. Capturing is an explicit operation (`npm run capture:screenshots`).
 */

import type { CommonArguments } from 'obsidian-integration-testing';

import {
  mkdirSync,
  writeFileSync
} from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { setTimeout as sleepInNode } from 'node:timers/promises';
import {
  captureDeviceScreenshot,
  computeLabelBand,
  evalInObsidian,
  labelScreenshot,
  pollInObsidian,
  readPngDimensions,
  resolveEmulatorDeviceId,
  runAdbText
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import sharp from 'sharp';
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import type { ScreenshotStage } from './test-helpers/screenshot-stages.test.helper.ts';

import {
  areAllLinksResolved,
  pollStage,
  startStage
} from './test-helpers/screenshot-stages.test.helper.ts';

const WIDTH_IN_PIXELS = 900;
const HEIGHT_IN_PIXELS = 1600;

/**
 * The AVD `scripts/vitest-config.ts` runs this suite on.
 */
const AVD_NAME = 'obsidian_screenshots';

/**
 * The height of the AVD's status bar, 24dp at its density of 320. Obsidian draws only its background there, and the clock
 * and the battery change between runs, so {@link shoot} paints the bar over.
 */
const STATUS_BAR_HEIGHT_IN_PIXELS = 48;

/**
 * A row of the status bar below its clock and icons, which shows only the background.
 */
const STATUS_BAR_BACKGROUND_ROW_IN_PIXELS = 44;

const CAPTION_BAND_HEIGHT_IN_PIXELS = computeLabelBand({ imageHeightInPixels: HEIGHT_IN_PIXELS, imageWidthInPixels: WIDTH_IN_PIXELS }).heightInPixels;

/**
 * The display's height for the length of the run: what is left of a frame once the caption band has its room.
 */
const DISPLAY_HEIGHT_IN_PIXELS = HEIGHT_IN_PIXELS - CAPTION_BAND_HEIGHT_IN_PIXELS;

/**
 * What the drawer's title says instead of the random name of the temporary vault.
 */
const VAULT_NAME = 'Demo vault';

/**
 * A cold-booted AVD renders its first view far more slowly than a warm desktop does.
 */
const RENDER_TIMEOUT_IN_MILLISECONDS = 120_000;

const TEST_TIMEOUT_IN_MILLISECONDS = 600_000;

const POLL_INTERVAL_IN_MILLISECONDS = 500;

const NATIVE_MENU_TIMEOUT_IN_MILLISECONDS = 20_000;

/**
 * Time for the page to be gone after it is told to reload, so the next closure reaches the new one.
 */
const RELOAD_DELAY_IN_MILLISECONDS = 5000;

/**
 * Time for a drawer to finish sliding, or a view to finish laying out, after its content is ready.
 */
const SETTLE_DELAY_IN_MILLISECONDS = 1500;

const IMAGES_DIRECTORY = join(process.cwd(), 'images', 'screenshots');

let deviceId = '';

beforeAll(async () => {
  deviceId = await resolveEmulatorDeviceId({ avdName: AVD_NAME });
  await runAdbText({ commandArguments: ['shell', 'wm', 'size', `${String(WIDTH_IN_PIXELS)}x${String(DISPLAY_HEIGHT_IN_PIXELS)}`], deviceId });

  await evalInObsidian({
    async callback({ app }): Promise<void> {
      const CLOSURE_RETURN_DELAY_IN_MILLISECONDS = 500;
      // Written to the file rather than set on the running app, which reads the native interface only as it starts.
      // Each note opens with its own `# H1`, so the inline title would print every name twice.
      await app.vault.adapter.process(`${app.vault.configDir}/app.json`, (json) => {
        const config = JSON.parse(json) as Record<string, unknown>;
        return JSON.stringify({ ...config, mobileNativeInterface: true, showInlineTitle: false });
      });
      window.setTimeout(() => {
        location.reload();
      }, CLOSURE_RETURN_DELAY_IN_MILLISECONDS);
    },
    vaultPath: vaultPath()
  });
  await sleepInNode(RELOAD_DELAY_IN_MILLISECONDS);
  await pollInObsidian({
    intervalInMilliseconds: POLL_INTERVAL_IN_MILLISECONDS,
    poll: isReloadedWithNativeInterface,
    timeoutInMilliseconds: RENDER_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'Obsidian never came back with its native interface on',
    until: (isReloaded: boolean): boolean => isReloaded,
    vaultPath: vaultPath()
  });
  await evalInObsidian({
    callback({ app, vaultName }): void {
      app.changeTheme('obsidian');
      app.vault.getName = (): string => vaultName;
    },
    input: { vaultName: VAULT_NAME },
    vaultPath: vaultPath()
  });
  await pollInObsidian({
    intervalInMilliseconds: POLL_INTERVAL_IN_MILLISECONDS,
    poll: areAllLinksResolved,
    timeoutInMilliseconds: RENDER_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the metadata cache never resolved every note',
    until: (isResolved: boolean): boolean => isResolved,
    vaultPath: vaultPath()
  });

  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
}, TEST_TIMEOUT_IN_MILLISECONDS);

afterAll(async () => {
  // The override outlives the run and a reboot, and every other suite that uses the AVD expects its own size.
  if (deviceId) {
    await runAdbText({ commandArguments: ['shell', 'wm', 'size', 'reset'], deviceId });
  }
});

describe('mobile store screenshots', () => {
  it('1 - selection mode in the drawer', { timeout: TEST_TIMEOUT_IN_MILLISECONDS }, async () => {
    expect(await stage('selection-mode', '01 Selection mode.md', '2 files, 1 folder')).toBe('2 files, 1 folder');
    await shoot(1, 'Selection mode: tap rows to tick them');
  });

  it('2 - core\'s menu for the selection', { timeout: TEST_TIMEOUT_IN_MILLISECONDS }, async () => {
    expect(await stage('more-menu', '01 Selection mode.md', '2 files, 1 folder')).toBe('2 files, 1 folder');
    await waitForNativeMenu();
    await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
    await shoot(2, 'More opens core\'s own menu for them all');
    // The page cannot close a native menu.
    await runAdbText({ commandArguments: ['shell', 'input', 'keyevent', 'KEYCODE_BACK'], deviceId });
    await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
  });

  it('3 - a select-by-rule prompt', { timeout: TEST_TIMEOUT_IN_MILLISECONDS }, async () => {
    const expected = 'Select by glob pattern in Materials/04 Select by rule: *a*';
    expect(await stage('rule-prompt', '04 Select by rule.md', expected)).toBe(expected);
    await shoot(3, 'Select by rule, in the folder the prompt names');
  });

  it('4 - the batch delete confirmation', { timeout: TEST_TIMEOUT_IN_MILLISECONDS }, async () => {
    expect(await stage('batch-delete', '05 Batch delete.md', 'Delete 3 files?')).toBe('Delete 3 files?');
    await shoot(4, 'One confirmation deletes the whole selection');
  });

  it('5 - the settings tab', { timeout: TEST_TIMEOUT_IN_MILLISECONDS }, async () => {
    expect(await stage('settings', null, 'settings')).toBe('settings');
    await shoot(5, 'The plugin\'s options, in its settings tab');
  });
});

/**
 * Reads whether the page has reloaded with the native interface on, and the plugin with it.
 *
 * @param params - The closure arguments.
 * @returns Whether Obsidian is ready for the first frame.
 */
function isReloadedWithNativeInterface({ app }: CommonArguments): boolean {
  return app.workspace.layoutReady && document.body.hasClass('has-native-chrome') && app.plugins.plugins['explorer-multi-select'] !== undefined;
}

/**
 * Photographs the device, captions the picture, and writes it as `images/screenshots/screenshot-mobile-<index>.png`.
 *
 * @param index - The 1-based listing position.
 * @param caption - The caption drawn under the picture.
 */
async function shoot(index: number, caption: string): Promise<void> {
  const bytes = await captureDeviceScreenshot({ deviceId, vaultPath: vaultPath() });

  // On any other AVD, or with the display's size not applied, this fails rather than shipping an off-spec image.
  expect(readPngDimensions(bytes)).toStrictEqual({
    heightInPixels: DISPLAY_HEIGHT_IN_PIXELS,
    widthInPixels: WIDTH_IN_PIXELS
  });

  // The harness's `paintOutStatusBar` fills the bar with one color, but beside an open drawer it has two. So one row of
  // its background is stretched over the whole bar.
  const statusBarBackground = await sharp(bytes)
    .extract({ height: 1, left: 0, top: STATUS_BAR_BACKGROUND_ROW_IN_PIXELS, width: WIDTH_IN_PIXELS })
    .resize({ fit: 'fill', height: STATUS_BAR_HEIGHT_IN_PIXELS, kernel: 'nearest', width: WIDTH_IN_PIXELS })
    .png()
    .toBuffer();
  const picture = await sharp(bytes)
    .composite([{ input: statusBarBackground, left: 0, top: 0 }])
    .extend({ bottom: CAPTION_BAND_HEIGHT_IN_PIXELS })
    .png()
    .toBuffer();
  const labeled = await labelScreenshot(new Uint8Array(picture), { text: caption });

  expect(readPngDimensions(labeled)).toStrictEqual({
    heightInPixels: HEIGHT_IN_PIXELS,
    widthInPixels: WIDTH_IN_PIXELS
  });

  mkdirSync(IMAGES_DIRECTORY, { recursive: true });
  writeFileSync(join(IMAGES_DIRECTORY, `screenshot-mobile-${String(index)}.png`), labeled);
}

/**
 * Stages a frame and waits in Node until it shows what it is about.
 *
 * @param screenshotStage - The frame to stage.
 * @param notePath - The demo note to open behind it, or `null` to leave the main area as it is.
 * @param expected - What the frame shows once it is ready.
 * @returns What the frame shows.
 */
async function stage(screenshotStage: ScreenshotStage, notePath: null | string, expected: string): Promise<string> {
  const shown = await pollInObsidian({
    input: { notePath, stage: screenshotStage },
    intervalInMilliseconds: POLL_INTERVAL_IN_MILLISECONDS,
    poll: pollStage,
    start: startStage,
    timeoutInMilliseconds: RENDER_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: `the ${screenshotStage} frame never showed ${expected}`,
    until: (result: string): boolean => result === expected,
    vaultPath: vaultPath()
  });
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
  return shown;
}

function vaultPath(): string {
  return getTemporaryVault().path;
}

/**
 * Waits until core's native menu is open, which nothing in the page can tell. On the device it is a window of its own.
 */
async function waitForNativeMenu(): Promise<void> {
  // `uiautomator` could name the menu's items, but Android kills it while Appium holds the accessibility connection.
  await vi.waitFor(async () => {
    expect(await runAdbText({ commandArguments: ['shell', 'dumpsys', 'window', 'windows'], deviceId })).toContain('Pop-Up Window');
  }, { interval: POLL_INTERVAL_IN_MILLISECONDS, timeout: NATIVE_MENU_TIMEOUT_IN_MILLISECONDS });
}
