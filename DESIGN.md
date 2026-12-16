# Owl Hours • The night lake

## Visual brief

This is a sleep diary for someone who has just woken up. Keep the first question and every sleep interval within reach. One reading column sits against the dark shore, with one uninterrupted landscape. At narrow widths the landscape becomes a short stage above the question. The paper boat and its passenger respond independently. No sound or notifications on load.

The morning flow asks for three observations. Optional focus and evening planning remain separate. Notes follow an answer, do not block the next tap, and lead to the underlying source. No rewards for giving a particular answer. The reading views use light paper and high-contrast ink so people can spend longer reading citations and comparing results.

## Review sequence

1. Critique at actual size. Remove a duplicated heading, redundant step label or inactive decoration before adding a control. Review the prominent action before scrolling. Inspired by [Impeccable](https://github.com/pbakaus/impeccable).
2. Test pointer,  keyboard, user-selected motion reduction and operating system reduction. The boat moves inside a fixed target. Pause affects CSS motion. The 3D viewer has separate playback controls. See [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) and [Motion accessibility](https://motion.dev/docs/react-accessibility).
3. Capture the full diary, reading and settings flows with tests/browser.cjs at 320, 390 and 1360 CSS pixels. Check overflow and the position of the last interval. Test actual visual output in addition to DOM assertions.
4. Audit content. Preserve time bounds, explicit missing values, opt-in storage and published denominators. Keep examples separate from personal and community data.

## Assets

The lake is an AI-generated background commissioned for this build. The moving owl, folded boat, rings, lunar phases and brand are local vector drawings. All decorative motion runs locally. There is no third-party motion SDK, CDN or runtime font request. Manrope and Newsreader include Vietnamese glyphs and ship unmodified with [their SIL Open Font Licenses](docs/assets). Sources are [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope) and [Newsreader](https://github.com/google/fonts/tree/main/ofl/newsreader). The GLB and Blender workbench are separate 3D assets. Never infer sleep duration from an illustration.
