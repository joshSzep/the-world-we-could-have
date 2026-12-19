# Static reader architecture

**Design decision.** The reader is cinematic. Each artifact gets nearly the entire viewport. No simulated browser, address bar, tab strip or permanent sidebar. The reader controls the pace. A newspaper should feel like a newspaper even when it follows a television broadcast.

**Deployment constraint.** The complete site lives in `site/`. Serve that directory unchanged over HTTP. No compilation, package installation, backend, API keys or runtime services. Keep research and unpublished story notes outside the public directory.

The details below are an implementation plan. Use the [reader experience](creative/experience.md) for pacing and the [editorial principles](creative/editorial-principles.md) for individual publications. Both the experience notes and the ending contain spoilers.

## The first minute

1. The visitor opens `index.html`, sees the title, dates and fictional framing, and chooses Begin. Offer Resume on a return visit.
2. The first publisher's page fills the available space. A quiet date and a small, labeled navigation control occupy a narrow edge outside the document. The page has its own typography, margins and reading width.
3. Next changes the document. Keep the old page visible until its replacement is ready. A direct cut is the default. A long pause belongs to the reader.
4. On the final advance, give the composition the entire viewport. Follow the [ending directions](creative/ending.md) exactly. Remove the usual date, navigation, progress and announcements that would compete with the caption or follow the question. Preserve native browser history. Credits are available earlier.

## Public files

| Path under `site/` | Responsibility |
| --- | --- |
| `index.html` | Opening, resume, restart and credits link |
| `reader.html` | Persistent reader shell and one active document |
| `archive.json` | Ordered primary sequence and optional supporting material |
| `css/`, `js/` | Reader styles and native JavaScript modules for loading, history, navigation and progress |
| `artifacts/<year>/<slug>/index.html` | One complete document, with local assets beside it |
| `publications/<publisher>/` | Shared typography, styles and dated design variants for recurring publications |
| `assets/` | Shared fonts, images, audio, captions and video |
| `credits.html`, `404.html` | Credits and a way back into the work |

Use paths relative to the document or module that owns them. Keep names lowercase and stable. Bundle essential assets locally. A reader should be able to revisit the archive years after a third-party service disappears.

## One source of reading order

Example manifest for illustration only. The entries are placeholders.

```json
{
  "version": 1,
  "sequence": ["winter-statement", "buying-guide"],
  "artifacts": {
    "winter-statement": {
      "date": "2026-12-18",
      "title": "Please disregard if already paid",
      "type": "document",
      "path": "artifacts/2026/winter-statement/",
      "related": ["tariff-notice"]
    },
    "buying-guide": {
      "date": "2026-12-19",
      "title": "Holiday buying guide",
      "type": "article",
      "path": "artifacts/2026/buying-guide/"
    },
    "tariff-notice": {
      "date": "2026-12-18",
      "title": "Winter tariff notice",
      "type": "notice",
      "path": "artifacts/2026/tariff-notice/"
    }
  }
}
```

- The sequence array fixes the order, including ties on the same date. IDs survive title changes and insertions. Treat dates as printed calendar dates without timezone conversion.
- An entry outside the sequence is supporting material. Open it from a related link with a way back to the same place. It never replaces the primary resume point.
- Reveal links to other primary artifacts only after the reader has encountered them. Keep later revelations out of optional documents. The manifest is public. Spoiler restraint is an editorial courtesy.
- Only load paths from known manifest entries. On a missing entry or failed load, offer Retry and a return to the last working page. Never overwrite progress with a failed load.

## Document boundaries

Use a titled, same-origin iframe for each trusted, authored artifact. This keeps a newspaper's CSS from affecting a bill or the reader controls. The iframe is a layout boundary. It provides no security isolation here. Keep third-party scripts out. Recreate fictional services locally.

Let the document own scrolling. Avoid a second vertical scrollbar around it. A form, audio player or photo gallery inside the document owns its interactions. Keep the shared controls outside the frame. A publisher redesign gets a new stylesheet so an edit in 2033 cannot accidentally restyle 2026.

A raw artifact URL should identify the work as fiction and offer a link into the reader at the right ID. Share the reader URL by default. Make fictional broken links look intentional and keep them out of the reader's navigation.

## Navigation and progress

- Address each primary item with a link such as `reader.html#buying-guide`. Read the initial hash and respond to browser Back and Forward without adding a second history entry. An explicit deep link wins over saved progress.
- Offer Previous, Next, the visited timeline and optional fullscreen through a compact control. Keep controls accessible by touch, mouse and keyboard. A tap on the document must never unexpectedly advance it.
- Handle Left and Right in the shell and the focused document. Ignore modified shortcuts, editable fields, media controls and interactions claimed by an artifact. Provide a keyboard route out of the frame. Restore focus after closing the timeline.
- Store the last primary ID, visited IDs and reading position per document in versioned local storage. Save after a successful display. Visiting a late item directly reveals only that item in the timeline. Resume is local to that browser. If storage fails, continue in memory.
- On restart, confirm before clearing local progress. Offer a way to revisit the beginning without erasing history.
- Preload at most the next primary document when appropriate. Avoid loading an entire decade of media. Do not autoplay sound. Respect reduced motion, captions, text zoom and small screens.

## Publishing

For Cloudflare Pages, connect the repository, select `main`, choose no framework preset, set the output directory to `site` and use `exit 0` if a build command is needed. Direct upload of the same directory is also possible. No hosting-specific code belongs in the reader.

For local review from the repository root, once the site exists:

```sh
python -m http.server 8000 --directory site
```

Open `http://localhost:8000/`. Use HTTP locally so the browser can load the manifest and modules just as it will in production.

## First implementation check

Build the opening and three visually distinct documents first. Include a long article, a bill readable on a phone and a broadcast with captions. Link one optional document. Try this sequence before producing the full archive:

1. Begin on a phone, scroll the article, follow a supporting link and return to the same paragraph.
2. Use the keyboard inside a document, operate the broadcast and return to navigation without triggering an unintended page change.
3. Reload, resume, revisit an earlier item and check that the timeline reveals no unseen titles. Repeat with storage disabled.
4. Open a direct link in a fresh browser. Check the fiction label, history, missing-ID recovery and reduced-motion behavior.
5. Test a stand-in for the closing composition. The date appears once, the last words stand alone and the reader adds nothing afterward.
