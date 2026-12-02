import type { KeymapContext } from 'obsidian';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import type { ExplorerTreeItem } from './explorer-tree-items.ts';

import {
  createKeyboardEvent,
  FakeExplorerTree,
  FakeScope
} from '../test-helpers/fake-explorer-tree.test.helper.ts';
import {
  ExplorerTreeKeyboard,
  isEditableTarget
} from './explorer-tree-keyboard.ts';

const SHIFT_SPACE: KeymapContext = { key: ' ', modifiers: 'Shift', vkey: ' ' };

describe('ExplorerTreeKeyboard', () => {
  let tree: FakeExplorerTree;
  let keyboard: ExplorerTreeKeyboard;

  beforeEach(() => {
    tree = new FakeExplorerTree();
    keyboard = new ExplorerTreeKeyboard(tree.asTree());
  });

  function selectedNames(): string[] {
    return [...tree.selectedDoms].map((item) => item.file.path).sort();
  }

  describe('toggleFocusedItem', () => {
    it('selects the focused row, makes it the anchor, and prevents the default', () => {
      const a = tree.addFile('a.md');
      tree.focusedItem = a;

      expect(keyboard.toggleFocusedItem(createKeyboardEvent())).toBe(false);
      expect(selectedNames()).toEqual(['a.md']);
      expect(tree.activeDom).toBe(a);
      expect(tree.onKeyOpen).not.toHaveBeenCalled();
    });

    it('deselects a selected row', () => {
      const a = tree.addFile('a.md');
      tree.focusedItem = a;
      tree.selectedDoms.add(a);

      expect(keyboard.toggleFocusedItem(createKeyboardEvent())).toBe(false);
      expect(selectedNames()).toEqual([]);
    });

    it('leaves the key to core when nothing is focused', () => {
      const keyboardEvent = createKeyboardEvent();

      expect(keyboard.toggleFocusedItem(keyboardEvent)).toBe(true);
      expect(tree.onKeyOpen).toHaveBeenCalledWith(keyboardEvent);
    });

    it('leaves the key to core in a text field', () => {
      tree.focusedItem = tree.addFile('a.md');
      const keyboardEvent = createKeyboardEvent(createEl('input'));

      expect(keyboard.toggleFocusedItem(keyboardEvent)).toBe(true);
      expect(tree.onKeyOpen).toHaveBeenCalledWith(keyboardEvent);
      expect(selectedNames()).toEqual([]);
    });
  });

  describe('clearSelection', () => {
    it('clears the whole selection and prevents the default', () => {
      const a = tree.addFile('a.md');
      const b = tree.addFile('b.md');
      tree.selectedDoms.add(a);
      tree.selectedDoms.add(b);

      expect(keyboard.clearSelection(createKeyboardEvent(), SHIFT_SPACE)).toBe(false);
      expect(selectedNames()).toEqual([]);
    });

    it('starts a fresh Shift range afterwards', () => {
      const a = tree.addFile('a.md');
      tree.addFile('b.md');
      const c = tree.addFile('c.md');
      tree.focusedItem = a;
      keyboard.extendRange(createKeyboardEvent(), 'forwards');

      keyboard.clearSelection(createKeyboardEvent(), SHIFT_SPACE);
      tree.focusedItem = c;
      keyboard.extendRange(createKeyboardEvent(), 'backwards');

      expect(selectedNames()).toEqual(['b.md', 'c.md']);
    });

    it('leaves the key alone when nothing is selected and no scope above binds it', () => {
      tree.addFile('a.md');
      tree.scope.parent = new FakeScope();

      expect(keyboard.clearSelection(createKeyboardEvent(), SHIFT_SPACE)).toBe(true);
    });

    it('leaves the key to a text field', () => {
      tree.selectedDoms.add(tree.addFile('a.md'));

      expect(keyboard.clearSelection(createKeyboardEvent(createEl('input')), SHIFT_SPACE)).toBe(true);
      expect(selectedNames()).toEqual(['a.md']);
    });

    it('hands the key to the parent scope when it does not clear, so a Shift+Space hotkey still runs', () => {
      const parent = new FakeScope();
      const shouldHotkeyRunDefault = vi.fn(() => false);
      parent.register(['Shift'], ' ', shouldHotkeyRunDefault);
      tree.scope.parent = parent;

      expect(keyboard.clearSelection(createKeyboardEvent(), SHIFT_SPACE)).toBe(false);
      expect(shouldHotkeyRunDefault).toHaveBeenCalledOnce();

      tree.selectedDoms.add(tree.addFile('a.md'));
      keyboard.clearSelection(createKeyboardEvent(), SHIFT_SPACE);
      expect(shouldHotkeyRunDefault).toHaveBeenCalledOnce();
    });
  });

  describe('selectAll', () => {
    it('selects the visible rows of the focused row\'s folder', () => {
      const folder = tree.addFolder('folder');
      const a = tree.addFile('folder/a.md', { parent: folder });
      tree.addFile('folder/b.md', { parent: folder });
      tree.addFile('folder/hidden.md', { isHidden: true, parent: folder });
      tree.addFile('outside.md');
      tree.focusedItem = a;

      expect(keyboard.selectAll(createKeyboardEvent())).toBe(false);
      expect(selectedNames()).toEqual(['folder/a.md', 'folder/b.md']);
    });

    it('selects every visible row when the folder is already fully selected', () => {
      const folder = tree.addFolder('folder');
      const a = tree.addFile('folder/a.md', { parent: folder });
      tree.addFile('outside.md');
      tree.focusedItem = a;

      keyboard.selectAll(createKeyboardEvent());
      keyboard.selectAll(createKeyboardEvent());

      expect(selectedNames()).toEqual(['folder', 'folder/a.md', 'outside.md']);
    });

    it('escalates even when a row in the folder cannot be selected', () => {
      const folder = tree.addFolder('folder');
      const a = tree.addFile('folder/a.md', { parent: folder });
      tree.addFile('folder/unselectable.md', { isSelectable: false, parent: folder });
      tree.focusedItem = a;

      keyboard.selectAll(createKeyboardEvent());
      expect(selectedNames()).toEqual(['folder/a.md']);

      keyboard.selectAll(createKeyboardEvent());
      expect(selectedNames()).toEqual(['folder', 'folder/a.md']);
    });

    it('uses the top level when nothing is focused', () => {
      const folder = tree.addFolder('folder');
      tree.addFile('folder/a.md', { parent: folder });
      tree.addFile('top.md');

      keyboard.selectAll(createKeyboardEvent());

      expect(selectedNames()).toEqual(['folder', 'top.md']);
    });

    it('leaves Ctrl/Cmd+A to a text field', () => {
      tree.addFile('a.md');

      expect(keyboard.selectAll(createKeyboardEvent(createEl('textarea')))).toBe(true);
      expect(selectedNames()).toEqual([]);
    });
  });

  it('extends a range into an expanded folder', () => {
    const before = tree.addFile('before.md');
    const folder = tree.addFolder('folder');
    tree.addFile('folder/inside.md', { parent: folder });
    tree.focusedItem = before;

    keyboard.extendRange(createKeyboardEvent(), 'forwards');
    keyboard.extendRange(createKeyboardEvent(), 'forwards');

    expect(selectedNames()).toEqual(['before.md', 'folder', 'folder/inside.md']);
  });

  describe('extendRange', () => {
    let a: ExplorerTreeItem;
    let b: ExplorerTreeItem;
    let c: ExplorerTreeItem;
    let d: ExplorerTreeItem;

    beforeEach(() => {
      a = tree.addFile('a.md');
      b = tree.addFile('b.md');
      c = tree.addFile('c.md');
      d = tree.addFile('d.md');
    });

    it('grows the range and shrinks it when the direction reverses', () => {
      tree.focusedItem = a;

      expect(keyboard.extendRange(createKeyboardEvent(), 'forwards')).toBe(false);
      keyboard.extendRange(createKeyboardEvent(), 'forwards');
      expect(selectedNames()).toEqual(['a.md', 'b.md', 'c.md']);

      keyboard.extendRange(createKeyboardEvent(), 'backwards');
      expect(selectedNames()).toEqual(['a.md', 'b.md']);
      expect(tree.activeDom).toBe(a);
    });

    it('crosses the anchor and keeps rows selected before the range started', () => {
      tree.selectedDoms.add(d);
      tree.focusedItem = b;

      keyboard.extendRange(createKeyboardEvent(), 'forwards');
      expect(selectedNames()).toEqual(['b.md', 'c.md', 'd.md']);

      keyboard.extendRange(createKeyboardEvent(), 'backwards');
      keyboard.extendRange(createKeyboardEvent(), 'backwards');
      expect(selectedNames()).toEqual(['a.md', 'b.md', 'd.md']);
    });

    it('starts a fresh range when something else moved the focus', () => {
      tree.focusedItem = a;
      keyboard.extendRange(createKeyboardEvent(), 'forwards');

      tree.clearSelectedDoms();
      tree.focusedItem = c;
      keyboard.extendRange(createKeyboardEvent(), 'forwards');

      expect(selectedNames()).toEqual(['c.md', 'd.md']);
    });

    it('starts a fresh range when a row it added was deselected', () => {
      tree.focusedItem = a;
      keyboard.extendRange(createKeyboardEvent(), 'forwards');
      tree.deselectItem(a);

      keyboard.extendRange(createKeyboardEvent(), 'forwards');

      expect(selectedNames()).toEqual(['b.md', 'c.md']);
    });

    it('keeps the range when the focus is already on the last row', () => {
      tree.focusedItem = c;
      keyboard.extendRange(createKeyboardEvent(), 'forwards');
      keyboard.extendRange(createKeyboardEvent(), 'forwards');

      expect(selectedNames()).toEqual(['c.md', 'd.md']);
    });

    it('anchors on the first row it focuses when nothing was focused', () => {
      keyboard.extendRange(createKeyboardEvent(), 'forwards');

      expect(selectedNames()).toEqual(['a.md']);
    });

    it('selects nothing when there is no row to focus', () => {
      const emptyTree = new FakeExplorerTree();
      const emptyKeyboard = new ExplorerTreeKeyboard(emptyTree.asTree());

      expect(emptyKeyboard.extendRange(createKeyboardEvent(), 'forwards')).toBe(false);
      expect(emptyTree.selectedDoms.size).toBe(0);
    });

    it('restarts at the focus when the anchor is no longer visible', () => {
      tree.focusedItem = a;
      keyboard.extendRange(createKeyboardEvent(), 'forwards');
      a.info.hidden = true;

      keyboard.extendRange(createKeyboardEvent(), 'forwards');

      expect(tree.selectedDoms.has(c)).toBe(true);
      expect(tree.activeDom).toBe(c);
    });

    it('leaves Shift+Up/Down to core in a text field', () => {
      const down = createKeyboardEvent(createEl('input'));
      const up = createKeyboardEvent(createEl('input'));

      expect(keyboard.extendRange(down, 'forwards')).toBe(true);
      expect(keyboard.extendRange(up, 'backwards')).toBe(true);
      expect(tree.onKeyArrowDown).toHaveBeenCalledWith(down);
      expect(tree.onKeyArrowUp).toHaveBeenCalledWith(up);
    });
  });

  describe('extendRangeToEnd', () => {
    const SHIFT_END: KeymapContext = { key: 'End', modifiers: 'Shift', vkey: 'End' };
    const SHIFT_HOME: KeymapContext = { key: 'Home', modifiers: 'Shift', vkey: 'Home' };
    let a: ExplorerTreeItem;
    let b: ExplorerTreeItem;
    let c: ExplorerTreeItem;
    let d: ExplorerTreeItem;

    beforeEach(() => {
      a = tree.addFile('a.md');
      b = tree.addFile('b.md');
      const folder = tree.addFolder('folder', { isCollapsed: true });
      tree.addFile('folder/inside.md', { parent: folder });
      c = tree.addFile('c.md');
      tree.addFile('hidden.md', { isHidden: true });
      d = tree.addFile('d.md');
    });

    it('selects from the focused row to the last visible row and focuses it', () => {
      tree.focusedItem = b;

      expect(keyboard.extendRangeToEnd(createKeyboardEvent(), SHIFT_END, 'forwards')).toBe(false);

      expect(selectedNames()).toEqual(['b.md', 'c.md', 'd.md', 'folder']);
      expect(tree.focusedItem).toBe(d);
      expect(tree.activeDom).toBe(b);
    });

    it('selects from the focused row to the first row, and swaps ends around the same anchor', () => {
      tree.focusedItem = c;

      keyboard.extendRangeToEnd(createKeyboardEvent(), SHIFT_HOME, 'backwards');
      expect(selectedNames()).toEqual(['a.md', 'b.md', 'c.md', 'folder']);
      expect(tree.focusedItem).toBe(a);

      keyboard.extendRangeToEnd(createKeyboardEvent(), SHIFT_END, 'forwards');
      expect(selectedNames()).toEqual(['c.md', 'd.md']);
    });

    it('continues a Shift+Up/Down range from its anchor, and Shift+Up/Down continues it after', () => {
      tree.selectedDoms.add(a);
      tree.focusedItem = c;
      keyboard.extendRange(createKeyboardEvent(), 'backwards');

      keyboard.extendRangeToEnd(createKeyboardEvent(), SHIFT_END, 'forwards');
      expect(selectedNames()).toEqual(['a.md', 'c.md', 'd.md']);

      keyboard.extendRange(createKeyboardEvent(), 'backwards');
      expect(selectedNames()).toEqual(['a.md', 'c.md']);
    });

    it('starts at the last clicked row when nothing is focused', () => {
      tree.activeDom = c;

      keyboard.extendRangeToEnd(createKeyboardEvent(), SHIFT_END, 'forwards');

      expect(selectedNames()).toEqual(['c.md', 'd.md']);
    });

    it('selects only the end row when nothing is focused or clicked', () => {
      keyboard.extendRangeToEnd(createKeyboardEvent(), SHIFT_HOME, 'backwards');

      expect(selectedNames()).toEqual(['a.md']);
    });

    it('selects nothing when there is no visible row', () => {
      const emptyTree = new FakeExplorerTree();
      const emptyKeyboard = new ExplorerTreeKeyboard(emptyTree.asTree());

      expect(emptyKeyboard.extendRangeToEnd(createKeyboardEvent(), SHIFT_END, 'forwards')).toBe(false);
      expect(emptyTree.selectedDoms.size).toBe(0);
    });

    it('hands the key to the parent scope in a text field', () => {
      const parent = new FakeScope();
      const shouldHotkeyRunDefault = vi.fn(() => false);
      parent.register(['Shift'], 'End', shouldHotkeyRunDefault);
      tree.scope.parent = parent;
      tree.focusedItem = a;

      expect(keyboard.extendRangeToEnd(createKeyboardEvent(createEl('input')), SHIFT_END, 'forwards')).toBe(false);
      expect(shouldHotkeyRunDefault).toHaveBeenCalledOnce();
      expect(keyboard.extendRangeToEnd(createKeyboardEvent(createEl('input')), SHIFT_HOME, 'backwards')).toBe(true);
      expect(selectedNames()).toEqual([]);
    });
  });
});

describe('isEditableTarget', () => {
  it('is true for text fields and editable content', () => {
    const editable = createDiv();
    Object.defineProperty(editable, 'isContentEditable', { value: true });

    expect(isEditableTarget(createKeyboardEvent(createEl('input')))).toBe(true);
    expect(isEditableTarget(createKeyboardEvent(createEl('textarea')))).toBe(true);
    expect(isEditableTarget(createKeyboardEvent(createEl('select')))).toBe(true);
    expect(isEditableTarget(createKeyboardEvent(editable))).toBe(true);
  });

  it('is false for other targets', () => {
    expect(isEditableTarget(createKeyboardEvent(createDiv()))).toBe(false);
    expect(isEditableTarget(createKeyboardEvent(document.createTextNode('text')))).toBe(false);
    expect(isEditableTarget(createKeyboardEvent())).toBe(false);
  });
});
