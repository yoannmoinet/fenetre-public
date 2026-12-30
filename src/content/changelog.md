# Changelog

## 2.0.0 (Unreleased)

Fenêtre 2 is a complete rebuild for current Macs. It keeps what Fenêtre is for, floating any URL, video, image, or document above your other windows, and modernizes everything around it.

### New

* A floating control bar, the pill, replaces the old toolbar. It appears when your pointer enters a window, comes back at the top edge, and hides itself when you leave.
* Pro: choose which actions sit in the pill and which go in its menu, by drag and drop in Settings.
* A short guided tour introduces the pill the first time you open a window.
* Menu bar tips show how to drop files on the Fenêtre icon and, in Pro, how to open a copied link with a shortcut.
* Right-click any window for its actions, and to copy links, text, and images.
* Light, dark, and system appearance.
* Redesigned Settings window.
* Open files from Finder with Open With, and open selected links, text, or files from any app with the Open in Fenêtre service.
* Pro: copying a link is detected reliably, including the same link copied twice.
* Pro: favorite any content, not only web pages.
* Markdown files switch between preview and source from the pill, and Mute, Markdown, and Mobile/Desktop show their current state.
* YouTube Shorts open in a vertical window.
* Videos that macOS cannot play natively, such as AVI, start playing while they convert and become seekable once converted.
* Privacy settings: choose whether to send error reports and usage data. Nothing is sent until you decide, and never the pages or files you open.

### Improved

* Native on Apple silicon and Intel Macs in a single universal app.
* Switching languages updates open windows without reloading them.
* Every pill action is translated and labeled for VoiceOver.
* Narrow windows keep the whole pill on screen.

### Security

* Websites must ask before using the camera or microphone, or before opening another app. Other device and location requests are declined.
* Websites shown in Fenêtre can no longer read data from other websites, as in a regular browser.
* Local files are only served to Fenêtre's own windows.
* Built on Electron 45 (Chromium 156) with Electron's hardening options enabled.

### Removed

* The browser extensions have been discontinued.

### Requirements

* macOS 13 Ventura or later.

## 0.8.1 (2021-04-11)

### Features

* feat: new icon for lite version

# 0.8.0 (2021-04-11)

### Bug Fixes

* fix: correctly use dlopen for native-keymaps
* fix: followup webpack bump fixes
* fix: update minification script
* fix: update twitch embed code
* fix: use correct shortcuts to move window around
* fix: webpack build issue
* fix: widevine banner styling

### Features

* feat: clean built app and more logs
* feat: upgrade to electron 12
* feat: upgrade to webpack 4
* feat: use native pdf reader

## 0.7.2 (2019-10-17)

### Bug Fixes

* fix: loading error handling
* fix: safer globalShortcut access
* fix: shortcut register with error handling

## 0.7.1 (2019-10-09)

### Bug Fixes

* fix: international keymapping
* fix: load urls with # in it
* fix: open in new Fenêtre for target=_blank
* fix: remove deprecations from electron 5.0.0
* fix: translate opening error
* fix: tray menu not showing recents and favorites
* fix: update  changelog url
* fix: update keymap signature
* fix: update preloaded script
* fix: window going behind fullscreen apps

### Features

* feat: add pdf support back after Electron upgrade
* feat: show banner where widevine is needed
* feat(free): remove perpetual "Go pro" popup.
* feat: update to electron 6

## 0.6.3 (2018-12-22)

### Features

* feat: add sandbox access to location, camera and microphone

## 0.6.2 (2018-12-22)

### Bug Fixes

* fix(parser): update content-type parser
* fix(youtube): use initialAddress as referrer to avoid 'Video unavailable issues'

## 0.6.1 (2018-09-05)

### Bug Fixes

* fix(hotkeys): better error handling on hotkeys registration
* fix(hotkeys): save latest hotkeys changes (moves)
* fix(parser): missing split in the content-type parser
* fix(parser): update youtube parser for cleaner processing

### Features

* feat: open recents and favorites at their size and position when closed
* feat(hotkeys): unregister shortcuts when no windows is focused

# 0.6.0 (2018-08-30)

### Bug Fixes

* fix(seethrough): activate seethrough at the correct distance
* fix(shortcuts): support different keyboard layouts
* fix(youtube): update youtube url parser to new url schemas

### Features

* feat(pro): add config for default position
* feat(pro): add favorites
* feat(pro): add hotkeys to move a Fenêtre on a grid
* feat(video): add "Move your window" video to help menu

## 0.5.6 (2018-04-04)

### Bug Fixes

* fix(i18n): add missing locales and make the file readable by translators
* fix(i18n): update wrong key for settings save fail
* fix(lite): reset go pro window with all onboarding messages
* fix(parser): update twitch parser for new urls format
* fix(resize): safer resize script

### Features

* feat(i18n): allow locale entries to have description and screenshots
* feat(window): fenetre visible on all spaces

## 0.5.5 (2018-02-24)

### Bug Fixes

* fix(mobile): remove mobile optimised view
* fix(popup): make video clickable in onboarding popup

## 0.5.4 (2018-01-27)

### Bug Fixes

* fix(plyr): correctly target plyr instance instead of array

### Features

* feat: add copy paste shortcuts and others

## 0.5.3 (2017-12-14)

### Bug Fixes

* fix(viewer): no more full refresh when opening more than 1 window
* fix: more async access of destroyed browserwindow handling
* fix(i18n): add missing translations for media errors

### Features

* feat(about): more info on the about window
* feat(tray): right-click opens the menu
* feat(viewer): add a better custom video player
* feat(window): no move/resize window when user did it first

## 0.5.2 (2017-12-11)

### Bug Fixes

* fix(image): handle image errors

### Features

* feat: open a new window when link with target=_blank
* feat(video): decode way more video formats
* feat: better url parser (now support url not sending head for example)

## 0.5.1 (2017-11-16)

### Bug Fixes

* fix(i18n): add missing locales and fix previous ones
* fix: error handler in both renderer and main processes
* fix: update pro checking for actions

### Features

* feat(free): new go pro video
* feat(free): update display of settings

# 0.5.0 (2017-11-16)

### Bug Fixes

* fix(clipboard): remove latency when using clipboard's value
* fix(extension): handle errors from browser extension listener
* fix(onboarding): make the popup larger
* fix: safe window event handlers in case of destroyed windows

### Features

* feat: make the app single instance
* feat(viewer): remove some of the asynchronous window's id logic
* feat: OSX High Sierra support
* feat(i18n): add localisation for French and English
* feat(tray): show all menus on the Free version
* feat(ui): slight design update of the top-bar
* feat: add help submenu with videos

## 0.4.7 (2017-10-22)

### Bug Fixes

* fix: do not register mouse while in see-through mode (thanks altermatte)

### Features

* feat: add a setting to control see-through mask radius
* feat: add description in settings
* feat: add setting to hide dock icon (thanks typicaltechtran JustinMoodie)
* feat: add settings to only activate opacity on hover
* feat: better class helper
* feat: make a google search from the clipboard if not a parsable URL

## 0.4.6 (2017-10-11)

### Bug Fixes

* fix: another destroyed window error
* fix: update destroyed window detection logic

### Features

* feat: new extension system

## 0.4.5 (2017-10-11)

### Bug Fixes

* fix(onboarding): change misleading message in first popup
* fix: change app type from helper to real app
* fix: do not download unsupported files, instead show a message

### Features

* feat: add flash support

## 0.4.3 (2017-10-11)

### Bug Fixes

* fix(about): better logo animation
* fix(browser): will now open with the extension more consistently
* fix(entitlements): remove server entitlement
* fix(free): no more dual content playing at the same time
* fix(markdown): remove leak of markdown viewer to every text files
* fix(onboarding): do not steal focus with onboarding popup
* fix(parser): keep the port of the url (thanks round, martinbalfanz)
* fix(pro): remove duplicate shortcut registration
* fix(resize): avoid any errors with NaN
* fix(settings): do not erase shortcuts when not set after saving settings
* fix(twitch): remove mobile view for Twitch (thanks dfcarpenter)
* fix(web): remove useragent attribute if null (thanks  codeurge)
* fix(window): avoid async access to window if destroyed
* fix: bug when accessing destroyed windows
* fix: update firefox extension link in settings (thanks Hates_)

### Features

* feat: add context menu and enable copy/paste
* feat: add Fenêtre to the 'Open With' of Finder and support file opening
* feat(free): make 'Go Pro' popup non perpetual, come once, and go forever

# 0.4.0 (2017-10-04)

### Features

* feat(free): allow browser extension to open through free app

## 0.3.9 (2017-10-03)

### Bug Fixes

* fix(pro): remove Go Pro link from tray

### Features

* feat: add a 'What's New?' link in the tray
* feat: better handle image resizing

## 0.3.8 (2017-10-03)

### Bug Fixes

* fix(parser): catch error when unresponding source
* fix(youtube): better youtu.be handling and bigger sizing
* fix: not set undef IS_PRODUCTION flags, set at build time
* fix(free): focus and show when opening a new url on a hidden window
* fix: update styling to better handle scrolling and github md style

### Features

* feat(free): add Go Pro link in the tray
* feat(free): make markdown preview a free feature
