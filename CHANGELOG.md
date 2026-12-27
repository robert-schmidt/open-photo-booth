# Changelog

All notable changes to Open Photo Booth are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.8.1] - 2026-12-27

### Fixed

- **Nikon Z: the camera's own full-resolution photo is used.** The booth looked for the file in the wrong place, so sessions were saved with a small live view picture instead, without the flash, and **Test shot** failed with "no such file" ([#5](https://github.com/robert-schmidt/open-photo-booth/issues/5)).
- **Nikon Z: live view starts again after the booth was closed.** It was left on in the camera, which then refused to start it ("live view didn't start (-109)").
- **Nikon Z: a photo waits for the autofocus to finish**, and a camera set to save RAW only is told apart from one that sent nothing.
- **Canon EOS, Nikon DSLRs and older Sony cameras are found on macOS 26 and older.** libgphoto2, which controls them, crashed there as soon as the booth looked for cameras. That was also why Nikon Z cameras weren't found in 0.5.0 to 0.5.2.

## [0.8.0] - 2026-12-27

### Added

- **Photos the right way round.** With **Settings → Camera → Turn photos the right way round** on, guests still see themselves as in a mirror while they pose, but their photos, boomerangs and prints are turned back, so the text on a shirt can be read. Off by default: photos stay mirrored like the preview, as before ([#7](https://github.com/robert-schmidt/open-photo-booth/issues/7)).
- **A full-screen switch in the settings**, under **This computer**: it hides the window's frame and the taskbar, or brings them back, at once. The same as F11, for a touch screen without a keyboard ([#8](https://github.com/robert-schmidt/open-photo-booth/issues/8)).
- **Duplicate an event.** **Settings → Event → Duplicate** makes a copy of the event in use, with all its settings and none of its photos: give it a name and it's ready. **New** still goes through the setup guide ([#9](https://github.com/robert-schmidt/open-photo-booth/issues/9)).

### Fixed

- **Saving the settings on Windows no longer ends full screen.** A booth put in full screen with F11 went back to a window at every save.
- **Messages show over the settings.** While the settings were open, a message such as "Could not save settings" was hidden behind them.
- **The setup guide fits a small window.** Its buttons were partly cut off in the smallest one.

## [0.7.0] - 2026-12-25

### Added

- **Leaving the settings with changes that aren't saved asks first**, on Esc and on the way to the layout editor. Until now they were dropped without a word.
- **"What would you like to make?" on the start screen**, above the buttons, when an event offers more than one thing to make. Each button has its own colour.

### Changed

- **The settings are easier to find your way in.** The menu has three parts: *Your event*, *Guests* and *The booth*. Each page is made of separate boxes, and a box's colour says what is in it: blue is what your guests see and use, amber uses the internet, the rest is how the booth works. Every setting has its explanation next to it, and what is on or off is a switch. Nothing you set has changed, but some settings moved:
  - **Start screen** is a page of its own: what guests can make, the start button's text and the pictures.
  - **Sharing** is a page of its own. **Your backgrounds** is now under **Photos**.
  - **App language**, the PIN, the kiosk mode and **Save photos to** are under **This computer** (it was *Admin*).
- **The guests' editing screen has three parts**: which photo, what to do with it, and how to finish. Behind the QR code, the rest of the screen steps back.
- **The layout editor's panels are grouped**: what an element holds, where it is, its border and shadow. The mouse and keyboard shortcuts are in a list that opens when you want it.
- **Questions say what they do**: "Remove event" and "Delete layout" in place of OK, in the app's own window.
- **The settings, the setup guide and the layout editor keep their own colour**: an event's colour is for the guests' screens.

### Fixed

- **The setup guide's "What can guests do?" step** had its boxes to tick under their names, far apart. They are next to them again, and the step fits the screen.
- **The list of cameras the booth controls** has its title back. It said only "Details".
- **Texts on a light event colour can be read**: they turn dark, on yellow for example, on the booth and on the page a QR code opens.

## [0.6.0] - 2026-12-25

### Added

- **Two-photo strip layout** (2×4 inches): two photos one above the other, with the event and the date below. Three of them fill a 4×6 sheet, ready for a printer's 2-inch cut or for scissors. By [@jecs27](https://github.com/jecs27) ([#6](https://github.com/robert-schmidt/open-photo-booth/pull/6)).
- **The settings, the setup guide and the layout editor in Spanish.** **Settings → Event → App language** chooses English or Español for the operator's screens on this booth. It is separate from each event's **Guests' language**, and your own event and layout names stay as you typed them. The setup guide starts by asking both languages. A booth whose guests' language is Spanish starts with Spanish settings. By [@jecs27](https://github.com/jecs27) (#6).
- **Portrait 4×6 paper: DNP's QW410.** When that is the printer in use, sheets go out portrait, and a landscape one is turned to fit. Made from the printer's specifications and not yet tried on a real one: if you have a QW410, tell us how it prints. By [@jecs27](https://github.com/jecs27) (#6).

### Changed

- **Settings: Save & close appears when something changed**; until then the button says Close, and Enter no longer closes the settings without saving. By [@jecs27](https://github.com/jecs27) (#6).
- **Print strips 2-up (4×6)** is now called **Fill a 4×6 sheet with strips**, since it also covers the new layout. It does the same as before for 2×6 strips, and keeps the setting you chose.

### Fixed

- **Copies are printed by printers whose driver ignores the number of copies.** With a printer chosen, each copy is now a print job of its own. By [@jecs27](https://github.com/jecs27) (#6).

## [0.5.3] - 2026-12-23

### Fixed

- **A Nikon Z camera is found again on macOS.** Since 0.5.0 the booth also asked libgphoto2 every time it looked for cameras, in the same program that runs Sony's and Nikon's SDKs. With a Nikon Z7 II plugged into an M4 MacBook Air, that crashed the program before it could answer, so the camera never showed up; 0.4.1 had found it. libgphoto2 now runs in a program of its own and isn't asked at all while Sony's or Nikon's SDK has a camera, so their cameras are reached the way they were in 0.4.1. If libgphoto2 crashes while it looks, the other cameras are still listed, and after the second time it is left alone until the app is restarted ([#5](https://github.com/robert-schmidt/open-photo-booth/issues/5)).

### Changed

- **`camera-helper probe` tries the cameras of Sony's and Nikon's SDKs; `camera-helper probe --gphoto` tries libgphoto2's.** One run used to try both kinds.

## [0.5.2] - 2026-12-11

### Fixed

- **A video message's preview shows the whole video**, fitted to the screen. A video from a camera with a large or upright picture showed only its top-left corner.
- **Background replacement finds people far better**, most of all in dim light and in upright photos. The person finder now looks at the part of the photo around the faces instead of the whole frame, so it no longer takes dark chairs and shelves for people or leaves holes in them. The background previews also appear sooner: the people are found once per photo, not once per backdrop.
- **The Look and Background lists show a spinner while their previews are made**, instead of staying empty or showing the previous guest's photo.

## [0.5.1] - 2026-12-11

### Fixed

- **The layout editor's font list shows every font installed on the computer.** It used to offer only the font the text already had (Georgia), and a short fixed list after clearing the box. A layout's font stays in the list on a computer that doesn't have it ([#1](https://github.com/robert-schmidt/open-photo-booth/issues/1)).
- **Portrait sheets, such as 2-up strips, print turned onto the paper instead of cropped** on printers whose 6×4 paper is landscape, like the DNP DS40 on Windows. Every sheet that isn't square is now sent landscape, and a portrait one is turned in the page, so the 2-inch cut lands between the strips ([#2](https://github.com/robert-schmidt/open-photo-booth/issues/2)).

## [0.5.0] - 2026-11-27

### Added

- **Camera control for Canon EOS, Nikon DSLRs, older Sony and more, through libgphoto2 (macOS, experimental).** The open-source library is now part of the Mac app, next to Sony's and Nikon's own SDKs: the cameras it can take photos with show up under **Settings → Camera** as *controlled over USB*. It has only been run against libgphoto2's virtual camera so far, not real bodies: please report how yours does. Builds from source get it with `npm run build:gphoto`.
- **The guests' screens in German, French, Spanish, Italian or Romanian**, chosen per event under **Settings → Event → Guests' language**: the buttons, hints and countdown texts, and the page a QR code opens on a phone. Your own texts stay as you typed them; the settings stay in English.
- **Your colour.** Each event can have its own colour for the buttons guests see, on the booth and on the page a QR code opens on their phone (**Settings → Event → Your colour**).
- **Guest details.** A short form before or after the photos (**Settings → Guest details**): the guest's name, email address and one question of yours, with answers to pick from if you like. The booth shows its own keyboard for it, guests can skip it, and an email address is saved only when the guest ticks the sentence saying what it is for. The list is `guests.csv` in the event's photos folder.
- **The event's own photos on the start screen.** With it on for an event, its newest twelve photos play as a slideshow until a guest starts, after your own start screen pictures if there are any.
- **`.cube` looks on boomerangs and videos**, not just photos.

### Changed

- **New versions are announced, not installed by themselves.** The app still looks for a new version every few hours, but now only tells you: in the settings, and with a dot on the ⚙️ of the start screen. **Update to …** there downloads it, installs it and restarts the app when it suits you, and **Look now** asks at once. Installing by itself is a setting you turn on, **Install new versions automatically**, and it is off for everyone after this update, whatever the old setting was.
- **Photos to phones: a QR code scanned before the app was restarted still works afterwards**, as long as the computer keeps its address on the network. The links used to end when the app closed.

## [0.4.1] - 2026-11-26

### Added

- **A pointer to Boothini** in Settings → About and in the README, for booths that want AI styles and online sharing. Nothing else changes: this app stays free and needs no account.

## [0.4.0] - 2026-11-26

### Added

- **Photos to guests' phones, over your own Wi-Fi.** With it on for an event, the editing screen has a Share button: its QR code opens the photo, boomerang or video on the guest's phone, served by the booth's computer. Nothing goes online; phones must be on the same network as the booth.
- **Guests can draw and sign on their photos** with a finger: six colours, three pen widths, Undo and Clear. Off until you turn it on for an event.
- **`.cube` colour presets as looks.** Point an event at a folder of `.cube` files (3D LUTs) and each becomes a look for photos, for guests to pick and as the event's default.
- **Start screen pictures.** A folder of images shows on the start screen in place of the camera view: one is a background, several play as a slideshow.
- **The app updates itself.** It asks this project's GitHub releases for a new version every few hours, downloads it and installs it when the booth is idle, never during a session. One switch in the settings turns it off. Versions up to 0.3.2 don't have this: install the next one by hand, once. Not yet tried on Windows.

### Changed

- The setup guide asks how guests get their photos (on their phone, printed).

## [0.3.2] - 2026-11-25

### Changed

- **The macOS app is signed and notarized by Apple.** It opens without the right-click step for apps from an unknown developer. The Windows installer is still unsigned.

## [0.3.1] - 2026-11-25

### Changed

- **Settings have a menu.** The sections are listed on the left, each with its icon, and one shows at a time, so nothing needs a long scroll. Save and Cancel stay in reach. In a narrow window the menu is a strip along the top.

## [0.3.0] - 2026-11-25

### Added

- **Camera settings in the app**, for cameras the booth controls over USB (Sony, Nikon Z): exposure mode, ISO, shutter speed, aperture, brightness (exposure compensation), white balance, flash mode and flash strength, under **Settings → Camera**. Each list shows what the camera offers right now, and a change goes to the camera at once. What the camera's own dial decides is shown greyed out.
- **Auto** hands the exposure to the camera for every photo (program auto, auto ISO and white balance, no compensation), and turns its flash on when one is found.
- **Set exposure from test shots** takes up to four test shots, measures each, and adjusts the camera until the photo is well exposed: by ISO when the camera is in manual (the way to shoot with studio flashes), by exposure compensation otherwise. It measures real photos, so the flash is in them.
- The settings say whether the camera's flash is ready (Nikon; Sony cameras don't report it).
- `camera-helper probe` also lists the camera's settings.

These are checked with the simulated camera only; like the rest of camera control, they haven't been tried on real Sony or Nikon bodies yet.

## [0.2.1] - 2026-11-25

### Changed

- **Much smaller downloads:** about 150 MB instead of 1 GB. The face swap models are no longer inside the installers. The booth downloads them once, the first time face swap is turned on (about 450 to 700 MB, needs internet that one time), and works offline after that.
- The setup guide, the start screen and **Settings → Face swap** say when that download will happen, show its progress, and offer **Download now** and **Try again**.

### Removed

- **Install from folder…** for the face swap models: the booth fetches them itself.

## [0.2.0] - 2026-11-25

### Added

- **Setup guide:** on first launch and for each new event, a few steps name the event, pick its layout and choose what guests can do.
- **Events:** any number of events, each with its own settings, dated photo folder (`YYYY-MM-DD Event name`) and a `sessions.jsonl` log of sessions and prints. The camera, printer, photos folder, kiosk mode and PIN stay with the computer.
- **Editing screen** in place of the old review screen:
  - Guests pick a look for all photos or just one, shown as thumbnails of their own photo.
  - Retake a single photo; the other photos and edits are kept.
  - Stickers (emoji and your own PNGs) that guests drag, pinch and turn, and face props that land on every face.
  - The screen finishes by itself after the idle time, shown on the Done button; any touch restarts it. Auto-print prints the edited layout.
- **Looks and effects, all on the booth:** auto-enhance, glam (skin smoothing), comic and sketch looks, background replacement (blur, backdrops or your own images), green screen, and no-blink shots.
- **Boomerangs and video messages** next to photos, saved as MP4. A boomerang also prints as a flip-book layout.
- **Face swap** into your own scenes, and live characters on the start screen. The downloads have its models built in; see the README for their licence.
- **Camera control (beta):** recent Sony and Nikon Z cameras plugged in by USB are listed by name under **Settings → Camera** and controlled directly: live view as the preview, the camera's own shutter and flash, and its full-resolution file saved. Focus at "1" in the countdown, a **Test shot** button, the camera's battery in the settings, and a fallback to the webcam while the camera is unplugged. In the macOS downloads; not yet in the Windows one.
- The settings list every camera model the booth controls, and say what resolution the camera in use delivers.
- The countdown preview is cut to the shape of the photo and follows the faces; photos are cropped around faces too.
- A hint on the start screen says how to open the settings until they've been opened once.
- **Settings → About** shows the version and a link to the project's page.
- `npm run e2e`: an end-to-end check that drives the real app with a fake camera through the setup guide, sessions, a simulated controlled camera, events, editing, boomerangs and videos, the settings PIN and the layout editor, in a throwaway profile.

### Changed

- The settings open with a ⚙️ button on the start screen instead of a long press on the corner (Ctrl/Cmd + `,` still works), and the setup guide offers to set the settings PIN.
- "Review screen (s)" is now "Finish after no touch for (s)", 45 seconds by default.
- Settings and the event list are written safely, so a power cut can't leave the booth without its PIN or photos folder.
- Release builds are hardened (Electron fuses) and the app is served from its own `app://` address.

- Inside an event's folder, finished layouts stay on top and the rest is filed by type: `Originals/`, `Prints/`, `Videos/`.

### Upgrading from 0.1.0

Your settings become the first event, and it keeps using its existing `<event name>` photo folder. Photos already in it stay where they are; new sessions use the folders by type.

## [0.1.0] - 2026-10-18

First public release.

### Added

- **Booth flow:** a touch-to-start screen with a live mirrored camera preview, a countdown, multi-shot sessions, a flash effect and a review screen with Retake, Print and Done that returns to the start screen on its own.
- **Built-in layouts:** classic 2×6 strip, postcard (one large and three small), grid of four, and single photo.
- **Layout editor:**
  - Create, edit, duplicate, delete and "use in booth" layouts.
  - Add photo slots, text, images, rectangles and ellipses.
  - Drag to move and resize; set colours with transparency, opacity, borders, shadows, rotation and layer order.
  - Undo/redo and keyboard shortcuts.
  - Paper size presets from 2×6 to 6×8.
- **Template import:** imports `template.xml` folders, the format used by dslrBooth/LumaBooth-style templates, including UTF-16 files and absolute Windows image paths.
- **Text:** `{event}` and `{date}` placeholders; text shrinks to fit its box.
- **Filters:** black & white, sepia, warm, vivid and faded, with a live layout preview in settings.
- **Printing:** silent printing to a chosen printer or through the system dialog, auto-print, copies, and 2×6 strips printed 2-up on 4×6 paper.
- **Storage:** each session is saved as soon as it's captured (individual shots and the finished layout) into a folder per event.
- **Kiosk mode:** fullscreen, the display is kept awake, settings are hidden behind a long-press or Ctrl/Cmd + `,`, and there's an optional settings PIN.
- **Settings:** event name, start button text, camera, mirror, layout, filter, countdown, pause between shots, review time, photo folder, printer, copies, auto-print and 2-up strips.
- **Input:** `Space`/`Enter` start a session, for USB buttons and foot pedals.
- **Installers:** macOS (Apple Silicon and Intel, ad-hoc signed) and Windows, built and published by GitHub Actions.

[Unreleased]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.8.1...HEAD
[0.8.1]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.5.3...v0.6.0
[0.5.3]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.5.2...v0.5.3
[0.5.2]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.5.1...v0.5.2
[0.5.1]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.4.1...v0.5.0
[0.4.1]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.3.2...v0.4.0
[0.3.2]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/robert-schmidt/open-photo-booth/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/robert-schmidt/open-photo-booth/releases/tag/v0.1.0
