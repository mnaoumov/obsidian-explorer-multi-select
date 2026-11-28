import type {
  MenuItem as MenuItemOriginal,
  Menu as MenuOriginal,
  OpenViewState,
  PaneType,
  TFile,
  WorkspaceLeaf
} from 'obsidian';

import {
  noop,
  noopAsync
} from '@mnaoumov/typescript-lib/function';
import { castTo } from '@mnaoumov/typescript-lib/object-utils';
import { strictProxy } from '@mnaoumov/typescript-test-toolkit/strict-proxy';
import {
  App,
  Menu,
  MenuItem,
  Platform
} from 'obsidian-test-mocks/obsidian';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import type { ExplorerTreeItem } from './explorer-tree-items.ts';

import { ExplorerBatchDelete } from '../batch-delete/explorer-batch-delete.ts';
import { PluginSettings } from '../plugin-settings.ts';
import {
  createKeyboardEvent,
  FakeExplorerView
} from '../test-helpers/fake-explorer-tree.test.helper.ts';
import { stubResizeObserver } from '../test-helpers/fake-resize-observer.test.helper.ts';
import { ExplorerSelectionComponent } from './explorer-selection-component.ts';

interface InternalPluginsHolder {
  // eslint-disable-next-line typescript-dev-toolkit/readonly-interface-members -- Test setup replaces the app's internal plugins with a controlled stub.
  internalPlugins: InternalPluginsLike;
}

interface InternalPluginsLike {
  readonly getEnabledPluginById: (id: string) => null;
}

interface MenuItemOnClickSpy {
  readonly onClick: ReturnType<typeof vi.fn>;
}

describe('ExplorerSelectionComponent', () => {
  let app: App;
  let leaves: WorkspaceLeaf[];
  let settings: PluginSettings;
  let statusBarItemEl: HTMLElement;
  let triggerWorkspaceLayoutReady: (() => void) | undefined;

  beforeEach(() => {
    vi.useFakeTimers();
    stubResizeObserver();
    app = App.createConfigured__();
    leaves = [];
    settings = new PluginSettings();
    triggerWorkspaceLayoutReady = undefined;
    app.asOriginalType__().workspace.getLeavesOfType = vi.fn(() => leaves);
    app.asOriginalType__().workspace.onLayoutReady = vi.fn((callback: () => void) => {
      triggerWorkspaceLayoutReady = callback;
    });
    app.asOriginalType__().workspace.revealLeaf = vi.fn(noopAsync);
    castTo<InternalPluginsHolder>(app.asOriginalType__()).internalPlugins = { getEnabledPluginById: (): null => null };
    statusBarItemEl = createDiv();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  function addExplorer(): FakeExplorerView['tree'] {
    return addExplorerView().tree;
  }

  function addExplorerView(): FakeExplorerView {
    const view = new FakeExplorerView();
    const leaf = strictProxy<WorkspaceLeaf>({
      loadIfDeferred: noopAsync,
      view: castTo<WorkspaceLeaf['view']>(view.asView())
    });
    leaves.push(leaf);
    return view;
  }

  function loadComponent(): ExplorerSelectionComponent {
    const component = new ExplorerSelectionComponent({ app: app.asOriginalType__(), getSettings: (): PluginSettings => settings, statusBarItemEl });
    component.load();
    triggerWorkspaceLayoutReady?.();
    vi.runAllTimers();
    return component;
  }

  function statusBarText(): string {
    // `isShown()` reads the layout, which jsdom does not have; `hide()` and `toggle()` set `display`.
    return statusBarItemEl.style.display === 'none' ? '' : statusBarItemEl.getText();
  }

  it('hides the status-bar item until something is selected', () => {
    addExplorer();
    loadComponent();

    expect(statusBarItemEl.hasClass('explorer-multi-select-status-bar-item')).toBe(true);
    expect(statusBarText()).toBe('');
  });

  it('counts the selection in the status bar as core changes it', () => {
    const tree = addExplorer();
    const folder = tree.addFolder('folder');
    const file = tree.addFile('file.md');
    loadComponent();

    tree.selectItem(folder);
    tree.selectItem(file);
    expect(statusBarText()).toBe('1 file, 1 folder');

    tree.deselectItem(folder);
    expect(statusBarText()).toBe('1 file');

    tree.clearSelectedDoms();
    expect(statusBarText()).toBe('');
  });

  it('recounts after a deletion, which the explorer removes from the selection behind the patches', async () => {
    const tree = addExplorer();
    const file = tree.addFile('file.md');
    loadComponent();
    tree.selectItem(file);

    tree.selectedDoms.delete(file);
    app.asOriginalType__().vault.trigger('delete', file.file);
    await noopAsync();

    expect(statusBarText()).toBe('');
  });

  it('puts its keys ahead of the keys core registered, and runs them', () => {
    const tree = addExplorer();
    const coreListener = vi.fn();
    tree.scope.register([], ' ', coreListener);
    const a = tree.addFile('a.md');
    tree.addFile('b.md');
    loadComponent();

    tree.focusedItem = a;
    tree.scope.dispatch([], ' ', createKeyboardEvent());
    expect(coreListener).not.toHaveBeenCalled();
    expect(statusBarText()).toBe('1 file');

    tree.scope.dispatch(['Shift'], 'ArrowDown', createKeyboardEvent());
    expect(statusBarText()).toBe('2 files');

    tree.scope.dispatch(['Shift'], 'ArrowUp', createKeyboardEvent());
    expect(statusBarText()).toBe('1 file');

    tree.scope.dispatch(['Mod'], 'A', createKeyboardEvent());
    expect(statusBarText()).toBe('2 files');

    tree.scope.dispatch(['Shift'], ' ', createKeyboardEvent());
    expect(statusBarText()).toBe('');

    tree.scope.dispatch(['Shift'], 'End', createKeyboardEvent());
    expect(statusBarText()).toBe('2 files');

    tree.scope.dispatch(['Shift'], 'Home', createKeyboardEvent());
    expect(statusBarText()).toBe('1 file');
  });

  it('routes core\'s click handling through the click settings', () => {
    const tree = addExplorer();
    const a = tree.addFile('a.md');
    const b = tree.addFile('b.md');
    vi.spyOn(app.asOriginalType__().workspace, 'setActiveLeaf').mockImplementation(noop);
    loadComponent();

    expect(tree.handleItemSelection(new MouseEvent('click', { ctrlKey: true }), a)).toBe(false);
    expect(statusBarText()).toBe('');

    settings.shouldToggleSelectionOnCtrlOrCommandClick = true;
    expect(tree.handleItemSelection(new MouseEvent('click', { ctrlKey: true }), a)).toBe(true);
    expect(statusBarText()).toBe('1 file');

    settings.shouldKeepSelectionOnClick = true;
    expect(tree.handleItemSelection(new MouseEvent('click'), b)).toBe(false);
    expect(statusBarText()).toBe('1 file');
    expect(tree.focusedItem).toBe(b);

    // Outside a click, a clear still clears.
    tree.clearSelectedDoms();
    expect(statusBarText()).toBe('');
  });

  it('reads the long-press setting when a long-press comes', () => {
    const view = addExplorerView();
    const file = view.tree.addFile('file.md');
    loadComponent();
    const isMobile = Platform.isMobile;
    Platform.isMobile = true;
    try {
      settings.shouldEnterSelectionModeOnLongPress = false;
      file.selfEl.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
      expect(view.containerEl.hasClass('explorer-multi-select-selection-mode')).toBe(false);

      settings.shouldEnterSelectionModeOnLongPress = true;
      file.selfEl.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
      expect(view.containerEl.hasClass('explorer-multi-select-selection-mode')).toBe(true);
    } finally {
      Platform.isMobile = isMobile;
    }
  });

  it('removes its keys and patches on unload', () => {
    const tree = addExplorer();
    const file = tree.addFile('file.md');
    const component = loadComponent();

    component.unload();

    expect(tree.scope.keys).toEqual([]);
    tree.selectItem(file);
    expect(statusBarText()).toBe('');
  });

  it('attaches once to each explorer, including one built after layout ready', () => {
    const first = addExplorer();
    leaves.push(strictProxy<WorkspaceLeaf>({ view: castTo<WorkspaceLeaf['view']>({}) }));
    loadComponent();
    const second = addExplorer();

    app.asOriginalType__().workspace.trigger('layout-change');
    app.asOriginalType__().workspace.trigger('layout-change');

    expect(first.scope.keys).toHaveLength(7);
    expect(second.scope.keys).toHaveLength(7);
  });

  it('clears the count when the explorer that last changed is closed', () => {
    const tree = addExplorer();
    const file: ExplorerTreeItem = tree.addFile('file.md');
    loadComponent();
    tree.selectItem(file);

    leaves.length = 0;
    app.asOriginalType__().workspace.trigger('layout-change');

    expect(statusBarText()).toBe('');
  });

  it('keeps the count when another explorer opens', () => {
    const tree = addExplorer();
    const file: ExplorerTreeItem = tree.addFile('file.md');
    loadComponent();
    tree.selectItem(file);

    addExplorer();
    app.asOriginalType__().workspace.trigger('layout-change');

    expect(statusBarText()).toBe('1 file');
  });

  it('adds a selection mode to each explorer and counts the selection in its bar', async () => {
    const view = addExplorerView();
    const file = view.tree.addFile('file.md');
    const component = loadComponent();
    expect(component.hasExplorer()).toBe(true);

    await component.toggleSelectionMode();
    expect(view.containerEl.hasClass('explorer-multi-select-selection-mode')).toBe(true);

    view.tree.selectItem(file);
    expect(barCountText(view)).toBe('1 file');

    view.tree.selectedDoms.delete(file);
    app.asOriginalType__().vault.trigger('delete', file.file);
    await noopAsync();
    expect(barCountText(view)).toBe('Nothing selected');

    await component.toggleSelectionMode();
    expect(view.containerEl.hasClass('explorer-multi-select-selection-mode')).toBe(false);
  });

  it('toggles nothing without an explorer, or while the explorer is still deferred', async () => {
    const component = loadComponent();
    expect(component.hasExplorer()).toBe(false);
    await component.toggleSelectionMode();

    leaves.push(strictProxy<WorkspaceLeaf>({ loadIfDeferred: noopAsync, view: castTo<WorkspaceLeaf['view']>({}) }));
    await component.toggleSelectionMode();
    expect(app.asOriginalType__().workspace.revealLeaf).toHaveBeenCalledOnce();
  });

  it('returns the first built explorer, without revealing it', () => {
    const component = loadComponent();
    expect(component.getExplorerView()).toBeNull();

    const view = addExplorerView();
    expect(component.getExplorerView()).toBe(view);
    expect(app.asOriginalType__().workspace.revealLeaf).not.toHaveBeenCalled();
  });

  it('reveals no explorer when there is none, or it stays deferred', async () => {
    const component = loadComponent();
    expect(await component.revealExplorer()).toBeNull();

    leaves.push(strictProxy<WorkspaceLeaf>({ loadIfDeferred: noopAsync, view: castTo<WorkspaceLeaf['view']>({}) }));
    expect(await component.revealExplorer()).toBeNull();
  });

  it('reveals the explorer and returns it', async () => {
    const view = addExplorerView();
    const component = loadComponent();

    expect(await component.revealExplorer()).toBe(view);
    expect(app.asOriginalType__().workspace.revealLeaf).toHaveBeenCalledOnce();
  });

  it('adds rows to the selection and returns the ones it added', () => {
    const view = addExplorerView();
    const a = view.tree.addFile('a.md');
    const b = view.tree.addFile('b.md');
    const locked = view.tree.addFile('locked.md', view.tree.root, { isSelectable: false });
    const component = loadComponent();
    view.tree.selectItem(a);

    expect(component.selectItems(view.asView(), [a, b, locked])).toEqual([b]);
    expect([...view.tree.selectedDoms]).toEqual([a, b]);
    expect(statusBarText()).toBe('2 files');
    expect(view.containerEl.hasClass('explorer-multi-select-selection-mode')).toBe(false);
  });

  it('inverts the selection among the visible rows', () => {
    const view = addExplorerView();
    const a = view.tree.addFile('a.md');
    const b = view.tree.addFile('b.md');
    const component = loadComponent();
    view.tree.selectItem(a);

    component.invertSelection(view.asView());

    expect([...view.tree.selectedDoms]).toEqual([b]);
  });

  it('turns the selection mode on after a command selects something on mobile', () => {
    const isMobile = Platform.isMobile;
    Platform.isMobile = true;
    try {
      const view = addExplorerView();
      const a = view.tree.addFile('a.md');
      const component = loadComponent();

      component.selectItems(view.asView(), []);
      expect(view.containerEl.hasClass('explorer-multi-select-selection-mode')).toBe(false);

      component.selectItems(view.asView(), [a]);
      expect(view.containerEl.hasClass('explorer-multi-select-selection-mode')).toBe(true);
    } finally {
      Platform.isMobile = isMobile;
    }
  });

  it('removes the selection mode of an explorer that was closed', () => {
    const view = addExplorerView();
    loadComponent();
    expect(view.containerEl.querySelector('.explorer-multi-select-toggle-button')).not.toBeNull();

    leaves.length = 0;
    app.asOriginalType__().workspace.trigger('layout-change');

    expect(view.containerEl.querySelector('.explorer-multi-select-toggle-button')).toBeNull();
  });

  describe('multi-item menu', () => {
    type SpiedMenuItem = MenuItemOnClickSpy & MenuItemOriginal;

    let isDesktopApp: boolean;

    beforeEach(() => {
      isDesktopApp = Platform.isDesktopApp;
    });

    afterEach(() => {
      vi.restoreAllMocks();
      Platform.isDesktopApp = isDesktopApp;
    });

    function createMenuItem(iconClass: string): SpiedMenuItem {
      const iconEl = createDiv();
      iconEl.createSvg('svg', { cls: iconClass });
      return castTo<SpiedMenuItem>({ iconEl, onClick: vi.fn() });
    }

    function triggerFilesMenu(items: MenuItemOriginal[], files: unknown[], source = 'file-explorer-context-menu'): MenuOriginal {
      const menu = Menu.create2__().asOriginalType2__();
      menu.items.push(...items);
      app.asOriginalType__().workspace.trigger('files-menu', menu, files, source, null);
      return menu;
    }

    function addedItems(menu: MenuOriginal): MenuItem[] {
      return menu.items.filter((item) => item instanceof MenuItem).map((item) => castTo<MenuItem>(item));
    }

    it('adds open items to the explorer\'s menu for several items, which open only the files', async () => {
      const opened: string[] = [];
      const paneTypes: PaneType[] = [];
      app.asOriginalType__().workspace.getLeaf = vi.fn((paneType?: boolean | PaneType) => {
        paneTypes.push(castTo<PaneType>(paneType));
        return castTo<WorkspaceLeaf>({
          openFile: (file: TFile, _state?: OpenViewState): Promise<void> => {
            opened.push(file.path);
            return noopAsync();
          }
        });
      });
      const a = await app.asOriginalType__().vault.create('a.md', '');
      const folder = await app.asOriginalType__().vault.createFolder('folder');
      const b = await app.asOriginalType__().vault.create('b.canvas', '');
      loadComponent();
      Platform.isDesktopApp = true;
      const menu = triggerFilesMenu([], [a, folder, b]);
      const items = addedItems(menu);
      expect(items.map((item) => [item.title__, item.icon__, item.section])).toEqual([
        ['Open 2 files in new tabs', 'lucide-file-stack', 'open'],
        ['Open 2 files in new window', 'lucide-picture-in-picture-2', 'open']
      ]);

      items[0]?.onClick__?.(new MouseEvent('click'));
      await vi.waitFor(() => {
        expect(opened).toEqual(['a.md', 'b.canvas']);
      });
      expect(paneTypes).toEqual(['tab', 'tab']);

      items[1]?.onClick__?.(new MouseEvent('click'));
      await vi.waitFor(() => {
        expect(opened).toHaveLength(4);
      });
      expect(paneTypes.slice(2)).toEqual(['window', 'tab']);
    });

    it('offers no new window off desktop, and no open items for one item, only folders or another menu', async () => {
      const a = await app.asOriginalType__().vault.create('a.md', '');
      const b = await app.asOriginalType__().vault.create('b.md', '');
      const folder = await app.asOriginalType__().vault.createFolder('folder');
      const other = await app.asOriginalType__().vault.createFolder('other');
      loadComponent();
      Platform.isDesktopApp = false;
      expect(addedItems(triggerFilesMenu([], [a, b])).map((item) => item.title__)).toEqual(['Open 2 files in new tabs']);
      expect(addedItems(triggerFilesMenu([], [a]))).toEqual([]);
      expect(addedItems(triggerFilesMenu([], [folder, other]))).toEqual([]);
      expect(addedItems(triggerFilesMenu([], [a, b], 'bases-context-menu'))).toEqual([]);
    });

    it('routes the Delete key to the batch delete for several rows, and to core for one', async () => {
      const deleteSelectionSpy = vi.spyOn(ExplorerBatchDelete.prototype, 'deleteSelection').mockResolvedValue();
      const tree = addExplorer();
      const coreHandleDelete = tree.handleDeleteSelectedItems;
      const a = tree.addFile('a.md');
      const b = tree.addFile('b.md');
      loadComponent();

      tree.selectItem(a);
      const singleEvent = createKeyboardEvent();
      await tree.handleDeleteSelectedItems(singleEvent);
      expect(coreHandleDelete).toHaveBeenCalledWith(singleEvent);
      expect(deleteSelectionSpy).not.toHaveBeenCalled();

      tree.selectItem(b);
      const batchEvent = createKeyboardEvent();
      const preventDefaultSpy = vi.spyOn(batchEvent, 'preventDefault');
      await tree.handleDeleteSelectedItems(batchEvent);
      expect(coreHandleDelete).toHaveBeenCalledOnce();
      expect(deleteSelectionSpy).toHaveBeenCalledOnce();
      expect(preventDefaultSpy).toHaveBeenCalledOnce();
    });

    it('re-points core\'s Delete item in the menu for the selection', () => {
      const deleteSelectionSpy = vi.spyOn(ExplorerBatchDelete.prototype, 'deleteSelection').mockResolvedValue();
      const tree = addExplorer();
      const a = tree.addFile('a.md');
      const b = tree.addFile('b.md');
      loadComponent();
      tree.selectItem(a);
      tree.selectItem(b);

      const otherItem = createMenuItem('lucide-folder-tree');
      const deleteItem = createMenuItem('lucide-trash-2');
      triggerFilesMenu([otherItem, deleteItem], [a.file, b.file]);

      expect(otherItem.onClick).not.toHaveBeenCalled();
      const callback = castTo<() => void>(deleteItem.onClick.mock.calls[0]?.[0]);
      callback();
      expect(deleteSelectionSpy).toHaveBeenCalledOnce();
    });

    it('leaves menus alone that are not the explorer\'s, have no Delete item, or are not for its selection', () => {
      const tree = addExplorer();
      const a = tree.addFile('a.md');
      const b = tree.addFile('b.md');
      const c = tree.addFile('c.md');
      loadComponent();

      const deleteItem = createMenuItem('lucide-trash-2');
      tree.selectItem(a);
      triggerFilesMenu([deleteItem], [a.file]);
      tree.selectItem(b);
      triggerFilesMenu([deleteItem], [a.file, b.file], 'bases-context-menu');
      triggerFilesMenu([createMenuItem('lucide-folder-tree')], [a.file, b.file]);
      triggerFilesMenu([deleteItem], [a.file, c.file]);
      triggerFilesMenu([deleteItem], [a.file, b.file, c.file]);

      expect(deleteItem.onClick).not.toHaveBeenCalled();
    });
  });
});

function barCountText(view: FakeExplorerView): null | string {
  return view.containerEl.querySelector('.explorer-multi-select-action-bar-count')?.textContent ?? null;
}
