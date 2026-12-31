# Explorer Multi-Select

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-explorer-multi-select)](https://github.com/mnaoumov/obsidian-explorer-multi-select/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27explorer-multi-select%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/explorer-multi-select) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-explorer-multi-select?label=Obsidian)](https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/main/manifest.json) [![CI](https://img.shields.io/github/actions/workflow/status/mnaoumov/obsidian-explorer-multi-select/ci.yml?branch=main&label=CI)](https://github.com/mnaoumov/obsidian-explorer-multi-select/actions/workflows/ci.yml) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-explorer-multi-select)

Select many files and folders in the built-in File explorer: checkboxes for touch, the missing keyboard keys, select by rule and one confirmation for a batch delete.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/films/select-many.mp4"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/mnaoumov/obsidian-explorer-multi-select/HEAD/images/films/select-many.png"><img src="images/films/select-many.gif" alt="Turn on selection mode from the File explorer's header, tick two files and a folder, the bar counts 2 files, 1 folder, Select all takes the rest, and Done puts the explorer back" width="600"></picture></a>

<!-- markdownlint-enable MD033 -->

- A selection mode with a checkbox on every row and an action bar, so a phone or a tablet can select at all.
- The missing keys: `Ctrl+A` / `Cmd+A`, `Space` to toggle a row, and a `Shift+Up` / `Shift+Down` range that shrinks when you turn back.
- Select by extension, glob pattern, property value or the explorer's filter, and invert the selection.
- One confirmation deletes the whole selection, through Obsidian's own delete, so the **Deleted files** setting holds.
- Works inside the core File explorer, not a view of its own: moving, bookmarking and link updating stay core's.

## Quick start

1. Install the plugin from [the official Community Plugins repository](https://community.obsidian.md/plugins/explorer-multi-select) and enable it.
2. Click the **Selection mode** button in the File explorer's header. On mobile, long-press a row, or pick **Selection mode** in the File explorer's `•••` menu.
3. Tap rows to tick them, then use **Move**, **Bookmark** or **Delete** in the bar under the tree, and **Done** to finish.

The documentation is an interactive demo vault, with buttons that select rows, run the commands and flip the settings for you. You can open it by:

1. [Browsing it online](https://mnaoumov.dev/obsidian-explorer-multi-select/), with nothing installed.
2. Running the `Explorer Multi-Select: Open demo vault` command, on desktop.
3. Downloading `explorer-multi-select-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-explorer-multi-select/releases).

## Feature tour

### Selection mode

Core's File explorer selects with Alt-click and Shift-click on desktop, and not at all on a phone. Selection mode puts a checkbox on every row and an action bar under the tree, with Move, Bookmark, Delete, More, Select all, Invert, Clear and Done, and a tap then toggles a row instead of opening it. Turn it on from the explorer's header, the `Explorer Multi-Select: Toggle selection mode` command, or a long-press on mobile, where the bar floats at the bottom of the sidebar in place of the File explorer's own buttons.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-desktop-1.png"><img src="images/screenshots/screenshot-desktop-1.png" alt="Selection mode: tick rows, then act on them all" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Selection mode](https://mnaoumov.dev/obsidian-explorer-multi-select/guides/selection-mode/)

### Keyboard and the selection count

`Ctrl+A` / `Cmd+A` selects the focused folder's rows, `Space` toggles the focused row and `Shift+Space` clears the selection. A `Shift+Up` / `Shift+Down` range shrinks when you reverse direction, where core's only grows, and `Shift+Home` / `Shift+End` extend it to the first or last row. The status bar counts what is selected, such as `12 files, 3 folders`, so you know what an action will touch before you run it.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-desktop-2.png"><img src="images/screenshots/screenshot-desktop-2.png" alt="The status bar counts the files and folders you selected" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Keyboard](https://mnaoumov.dev/obsidian-explorer-multi-select/guides/keyboard/), [Selection count](https://mnaoumov.dev/obsidian-explorer-multi-select/guides/selection-count/)

### Select by rule

Commands select by extension, by glob pattern, by property value, or every file the explorer's filter shows, in the focused folder or everything under it. Each rule adds to the selection, so rules combine, and `Explorer Multi-Select: Invert selection` flips it.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-desktop-3.png"><img src="images/screenshots/screenshot-desktop-3.png" alt="Select by rule, in the folder the prompt names" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Select by rule](https://mnaoumov.dev/obsidian-explorer-multi-select/guides/select-by-rule/)

### Batch delete

Core asks once per item when you delete a selection. With two or more rows selected, the Delete key, the action bar and core's context menu ask once, listing what goes and warning about links from notes that stay. Each item still goes through Obsidian's own delete, so the **Deleted files** setting holds.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-desktop-4.png"><img src="images/screenshots/screenshot-desktop-4.png" alt="One confirmation deletes the whole selection" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Batch delete](https://mnaoumov.dev/obsidian-explorer-multi-select/guides/batch-delete/)

### Opening and clicking

Core's menu for several items has no way to open them. It gains **Open in new tabs** and, on desktop, **Open in new window**, which open the selected files in order and skip the folders. Two opt-in settings change clicks: Ctrl/Cmd-click toggles a row instead of opening a new tab, and a plain click keeps the selection while it opens a file.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-desktop-5.png"><img src="images/screenshots/screenshot-desktop-5.png" alt="Every option is a toggle in the settings tab" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Open the selection](https://mnaoumov.dev/obsidian-explorer-multi-select/guides/open-the-selection/), [Click settings](https://mnaoumov.dev/obsidian-explorer-multi-select/guides/click-settings/)

## Documentation

- [Documentation](https://mnaoumov.dev/obsidian-explorer-multi-select/): the demo vault as a website, one guide per feature.
- [Settings](https://mnaoumov.dev/obsidian-explorer-multi-select/guides/settings/): every setting and its default.
- [Debugging](https://mnaoumov.dev/obsidian-lib/guides/debugging/): debug messages for this plugin (id: `explorer-multi-select`) are hidden by default.
- [Changelog](https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/CHANGELOG.md)
- [Contributing](https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/CONTRIBUTING.md)
- [Beta versions](https://github.com/mnaoumov/obsidian-explorer-multi-select/releases): install the latest beta with [BRAT](https://community.obsidian.md/plugins/obsidian42-brat), by clicking [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-explorer-multi-select).

## See also

[My other Obsidian resources](https://mnaoumov.dev/obsidian/)

| Plugin | Features | How `Explorer Multi-Select` differs |
| --- | --- | --- |
| [`Column Explorer`](https://community.obsidian.md/plugins/column-explorer) | Miller-column file manager that replaces the tree; Ctrl/Cmd- and Shift-click multi-select; long-press selection mode with a bottom bar on mobile | Same selection goal in its own view; keeps the core File explorer; adds select by rule, keyboard selection keys and one batch-delete confirmation |
| [`Drawer Explorer`](https://community.obsidian.md/plugins/drawer-explorer) | Pop-up drawer file tree; vim-style keys; `Space` and visual-range selection; bulk delete, cut, copy and paste | Same selection goal in its own drawer; works in the core File explorer; adds a touch selection mode and select by rule; omits modal vim keys |
| [`File Commander`](https://community.obsidian.md/plugins/file-commander) | Separate batch-file list; folder and tag filters; delete, move, tag and rename; link and image cleanup | Different surface: selects inside the core File explorer instead of a list of its own; omits tagging, renaming and cleanup |
| [`Notebook Navigator`](https://community.obsidian.md/plugins/notebook-navigator) | Dual-pane browser that replaces the File explorer; previews; calendar; keyboard and click multi-select | Same selection goal in its own view; keeps the core File explorer; adds a touch selection mode and select by rule |
| [`Sidebar Keyboard Navigation`](https://community.obsidian.md/plugins/sidebar-keyboard-navigation) | Vim-like keys in the core File explorer; selection toggle and clear; delete or open the selection | Overlaps in the core File explorer on toggle, clear and delete; adds a touch selection mode, select by rule, select all and a selection count; omits vim navigation |
| [`Yazi Explorer`](https://community.obsidian.md/plugins/yazi-explorer) | On-demand keyboard explorer; Miller columns; preview and search; multi-select, select all and invert | Same selection goal in its own view; works in the core File explorer; adds a touch selection mode and select by rule |

Last searched for similar plugins on 2026-11-22.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-explorer-multi-select/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the `Explorer Multi-Select: Report a bug` command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in. `Explorer Multi-Select: Request a feature` opens the feature request form with the plugin version filled in, and `Explorer Multi-Select: Start a discussion` opens a new question in the repository's Discussions.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-explorer-multi-select/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
