# CHANGELOG

## 1.5.1

This release has 1 fix and 2 documentation changes. 2 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Fixed

- **selection-mode:** keep the action bar and its toggle reachable on Obsidian 1.16 phones

### Documentation

- re-take the phone screenshots with Obsidian's native bar in the drawer
- say how to tell an event target's type in every supported version

## 1.5.0

This release has 1 new feature, 1 fix and 1 documentation change. 8 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **commands:** add `Request a feature` and `Start a discussion`

### Fixed

- **settings:** never save the defaults over settings that could not be read

### Documentation

- add .env.example with every key of .env

## 1.4.0

This release has 1 new feature, 1 fix and 2 documentation changes. 7 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **settings:** link the update notice straight to the repository changelog

### Fixed

- **manifest:** give manifest.json and the README one description

### Documentation

- **agents:** record the CI release dispatch
- **agents:** record the release script rename and the vault config override

## 1.3.1

This release has 1 fix and 5 documentation changes. 7 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Fixed

- match the phone action bar to core when floating navigation is off

### Documentation

- rewrite the README to the four-audience skeleton
- record the select-many hero film for the README
- build the documentation site from the demo vault
- name the dependency check among the gate steps
- **agents:** record the integration-test scroll and timing traps

## 1.3.0

This release has 3 new features and 10 documentation changes. 8 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **selection-mode:** float the action bar as a pill at the bottom of a phone's sidebar (<https://github.com/mnaoumov/obsidian-advanced-note-composer/issues/316>)
- extend the selection to the first or last row with Shift+Home and Shift+End
- open a multi-file selection in new tabs or a new window

### Documentation

- re-capture the phone screenshots and steady the integration tests
- **readme:** add the missing comma to the Debugging section
- write command names as one code span
- **demo-vault:** show command names as code in the demo notices
- say the Open demo vault command is desktop-only
- **readme:** refresh the See also table and add Drawer Explorer
- **readme:** badge line with Obsidian downloads, minimum Obsidian version and CI
- **changelog:** regroup the published release notes for readers
- make issue attachments optional and strongly encouraged
- link to the Obsidian resources page

## 1.2.0

This release has 1 new feature and 4 documentation changes. 8 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- add a Report a bug command

### Documentation

- **readme:** point bug reports at the Report a bug command
- add issue-filing instructions for AI agents
- **readme:** combine related resources and plugin comparisons
- **readme:** list similar plugins

## 1.1.0

This release has 2 new features, 2 fixes and 4 documentation changes. 7 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- clear the File explorer selection with Shift+Space
- add a Clear selection button to the selection mode's action bar

### Fixed

- toggle folders on Ctrl/Cmd-click when Folder notes takes their clicks
- toggle folders in selection mode when Folder notes takes their clicks

### Documentation

- shorten the debugging section
- **readme:** lead the Debugging section with `Advanced Debug Mode`
- link the community directory listing from the installation section
- link the changelog from the README and record the 1.0.0 release

## 1.0.0

This release has 5 new features, 1 fix and 3 documentation changes. 4 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- delete a multi-item selection in the File explorer with one confirmation
- add select-by-rule commands to the File explorer
- add Ctrl/Cmd-click toggling and sticky selection to the File explorer
- add a touch selection mode to the File explorer
- add keyboard selection and a status-bar count to the File explorer

### Fixed

- **demo-vault:** stop linking to the gitignored scratch note

### Documentation

- add the desktop and mobile screenshots, captured from the demo vault
- document every `Explorer Multi-Select` feature in the demo vault and README
- record the approved design in AGENTS.md
