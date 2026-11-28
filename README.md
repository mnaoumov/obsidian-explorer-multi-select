# Explorer Multi-Select

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-explorer-multi-select)](https://github.com/mnaoumov/obsidian-explorer-multi-select/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27explorer-multi-select%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/explorer-multi-select) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-explorer-multi-select?label=Obsidian)](https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/main/manifest.json) [![CI](https://img.shields.io/github/actions/workflow/status/mnaoumov/obsidian-explorer-multi-select/ci.yml?branch=main&label=CI)](https://github.com/mnaoumov/obsidian-explorer-multi-select/actions/workflows/ci.yml) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-explorer-multi-select)

Selecting several files and folders in [Obsidian](https://obsidian.md/)'s File explorer is hard. On desktop you get Alt-click and Shift-click, a Shift+Up/Down range that only ever grows, no Select all, and one dialog per item when you delete. On a phone or a tablet you get no multi-select at all.

`Explorer Multi-Select` fixes that inside the File explorer you already use, rather than replacing it with a view of its own. It adds a selection mode with checkboxes and an action bar for touch, the missing keyboard keys, commands that select by extension, glob pattern, property value or the explorer's filter, a count in the status bar, and one confirmation for a batch delete. Moving, bookmarking and link updating stay core's own, so they behave exactly as they always have.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-desktop-1.png"><img src="images/screenshots/screenshot-desktop-1.png" alt="Selection mode: tick rows, then act on them all" width="600"></a>

<details>
<summary>More screenshots</summary>

<div>
<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-desktop-2.png"><img src="images/screenshots/screenshot-desktop-2.png" alt="The status bar counts the files and folders you selected" width="600"></a>
<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-desktop-3.png"><img src="images/screenshots/screenshot-desktop-3.png" alt="Select by rule, in the folder the prompt names" width="600"></a>
<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-desktop-4.png"><img src="images/screenshots/screenshot-desktop-4.png" alt="One confirmation deletes the whole selection" width="600"></a>
<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-desktop-5.png"><img src="images/screenshots/screenshot-desktop-5.png" alt="Every option is a toggle in the settings tab" width="600"></a>
<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-mobile-1.png"><img src="images/screenshots/screenshot-mobile-1.png" alt="Selection mode: tap rows to tick them" width="270"></a>
<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-mobile-2.png"><img src="images/screenshots/screenshot-mobile-2.png" alt="More opens core's own menu for them all" width="270"></a>
<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-mobile-3.png"><img src="images/screenshots/screenshot-mobile-3.png" alt="Select by rule, in the folder the prompt names" width="270"></a>
<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-mobile-4.png"><img src="images/screenshots/screenshot-mobile-4.png" alt="One confirmation deletes the whole selection" width="270"></a>
<a href="https://github.com/mnaoumov/obsidian-explorer-multi-select/blob/HEAD/images/screenshots/screenshot-mobile-5.png"><img src="images/screenshots/screenshot-mobile-5.png" alt="Every option is a toggle in the settings tab" width="270"></a>
</div>

</details>

<!-- markdownlint-enable MD033 -->

## Demo vault

**The documentation is an interactive demo vault.** Every feature has a note that explains what it does and why you would want it, with buttons that select rows, run the commands and flip the settings, so you can watch it happen.

**[Start reading here](<./demo-vault/00 Start.md>)** — it is plain markdown, so it works on `GitHub` with nothing installed.

A copy of the vault ships with every release. You can access it via any of the following:

1. Running the **`Explorer Multi-Select`: Open demo vault** command, on desktop. The command is not available on mobile, so use the next option there.
2. Downloading `explorer-multi-select-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-explorer-multi-select/releases). It unzips into a single `explorer-multi-select-demo-vault-<version>` folder.
3. Browsing its source in [`demo-vault/`](./demo-vault/README.md) in this repository.

## What it does

- **Selection mode** puts a checkbox on every row and an action bar under the tree, with Move, Bookmark, Delete, More actions, Select all, Invert selection, Clear selection and Done. A tap toggles a row instead of opening it. On mobile, a long-press turns it on. On a phone the bar floats at the bottom of the sidebar, in place of the File explorer's own buttons, which come back with Done. [01 Selection mode](<./demo-vault/01 Selection mode.md>)
- **Keyboard selection**: `Ctrl+A` / `Cmd+A` selects the focused folder's rows, `Space` toggles the focused row, `Shift+Space` clears the selection, a `Shift+Up` / `Shift+Down` range shrinks when you reverse direction, and `Shift+Home` / `Shift+End` extend it to the first or last row. [02 Keyboard](<./demo-vault/02 Keyboard.md>)
- **A selection count** in the status bar, such as `12 files, 3 folders`. [03 Selection count](<./demo-vault/03 Selection count.md>)
- **Select by rule**: commands that select by extension, by glob pattern, by property value, or every file the explorer's filter shows, in the focused folder or everything under it, and a command that inverts the selection. [04 Select by rule](<./demo-vault/04 Select by rule.md>)
- **One confirmation for a batch delete**, from the Delete key, the action bar or core's context menu. Each item still goes through Obsidian's own delete, so the **Deleted files** setting holds. [05 Batch delete](<./demo-vault/05 Batch delete.md>)
- **Open the selection**: core's menu for several items gains **Open in new tabs** and, on desktop, **Open in new window**, which open the selected files in order and skip the folders. [07 Open the selection](<./demo-vault/07 Open the selection.md>)
- **Two opt-in click settings**: Ctrl/Cmd-click toggles a row, and a plain click keeps the selection while it opens a file. [06 Click settings](<./demo-vault/06 Click settings.md>)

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

## Installation

The plugin is available in [the official Community Plugins repository](https://community.obsidian.md/plugins/explorer-multi-select).

### Beta versions

To install the latest beta release of this plugin (regardless if it is available in [the official Community Plugins repository](https://community.obsidian.md) or not), follow these steps:

1. Ensure you have the [BRAT plugin](https://community.obsidian.md/plugins/obsidian42-brat) installed and enabled.
2. Click [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-explorer-multi-select).
3. An Obsidian pop-up window should appear. In the window, click the `Add plugin` button once and wait a few seconds for the plugin to install.

## Debugging

By default, debug messages for this plugin (id: `explorer-multi-select`) are hidden.

If you need to enable them refer to the [documentation](https://mnaoumov.dev/obsidian-lib/guides/debugging/).

## Changelog

All notable changes to this project will be documented in the [CHANGELOG](./CHANGELOG.md).

## Contributing

Contributions are welcome — see [CONTRIBUTING](./CONTRIBUTING.md) to get set up.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-explorer-multi-select/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the **`Explorer Multi-Select`: Report a bug** command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-explorer-multi-select/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
