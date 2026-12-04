---
title: 'From MINI to YINI: How a Configuration Format Took Shape'
description: 'Trace the YINI configuration format from its INI-inspired beginnings to clearer section markers, simpler lists, and checks that catch unfinished settings (up to version RC 7 in late 2026).'
slug: 'from-mini-to-yini-how-a-configuration-format-took-shape'
pubDate: '2026-11-28'
category: 'understanding-yini'
tags:
    - configuration
    - history
    - language-design
featured: false
draft: false
---

YINI is a human-readable configuration format for application settings. In its early versions, the line # Window created a new section (a section is a group of settings). By May 2025, that same line was a comment. The story of what happened to `#` shows how the YINI configuration format changed as people wrote files and gave feedback. [YINI section marker history](/refs/rationale/#section-marker-history)

## 2024 · A personal project starts with INI

In September 2024, developer Marko K. Seppänen needed a text file for a personal project's settings. He liked the named settings and sections of INI files and wanted a specification that spelled out how programs should read them. [Why YINI was created](/refs/rationale/#a1-why-was-yini-created)

The first draft was called **MINI**, the name clearly was inspired by the name **INI**. It briefly then became **miniCONFIG** before taking the name **YINI** on October 2. - YINI comes from the phrase "Yet another INI" - By the first public alpha on October 8, the format already supported sections, settings like `width = 800`, and lists of values.

## 2025 · A section marker that shows nesting

After some user feedback, the May beta adopted `^` as the main section marker (Beta 6), leaving the `#` available for other purposes. Repeating the section marker made the nesting depth visible in the header.

```yini
^ Window
width = 800

^^ Toolbar
# Keep the toolbar hidden at startup
visible = false
```

The two carets (`^^`) put `Toolbar` inside `Window`. The line starting with `# ` is a comment, a style familiar to people who work with Python or Bash. The example still works today, though the rule about the space after `#` has changed (to avoid subtle bugs where one forgets to add the space before the comment text itself).

That spring also brought triple-quoted strings for text that spans multiple lines. Inline objects followed in June, letting developers group named values inside braces. The first release candidate arrived in July.

## Spring 2026 · One list syntax and one job for `#`

Before the March revision, YINI had two ways to write the same list.

| Earlier shorthand (removed) | Bracketed form |
|---|---|
| `colors: "red", "blue"` | `colors = ["red", "blue"]` |

The bracketed form stayed (RC 4). Its opening and closing brackets show exactly where the list begins and ends. [Why colon-based lists were removed](/refs/rationale/#d31-why-colon-based-lists-were-removed)

In April, `/END` became required again in strict mode (YINI has two modes, lenient mode is the other) in RC 5. If a file is cut short before the marker, a strict parser can catch the missing ending. In lenient mode, the marker remains optional. [Why strict mode requires `/END`](/refs/rationale/#b25-why-strict-mode-requires-end)

May brought `#` back into the discussion. Under the old rule, `color = #FF0033` assigned a hexadecimal number. One space after `#` turned the rest of the line into a comment. The May revision dropped `#` as a number prefix (RC 6), so spacing no longer decides whether it starts a comment. The same number can be written as `color = 0xFF0033`. [Why `#` was removed from hexadecimal notation](/refs/rationale/#d32-why--as-hexadecimal-notation-was-removed)

## Late 2026 · Catching duplicate sections and unfinished settings

In November, YINI made duplicate sections an error in lenient mode, matching strict mode (RC 7). A second `^^ Toolbar` under the same `Window` now makes the file invalid. Earlier lenient versions kept the first section and warned about the duplicate. [YINI specification change history](/refs/specification/#164-spec-changes)

In lenient mode, RC 7 reads an unfinished setting, such as `timeout =`, and reads it as `null` in lenient mode. The next specification draft (probably be numbered as RC 8) makes that line an error in both modes. If the empty value is deliberate, `timeout = null` says so explicitly.

Try the window example in the [YINI Playground](/playground/). Change visible to true and see where the value appears in the parsed output. To write and validate a file locally, follow [Get Started](/use-yini/get-started/).

## Further reading

- [Getting Started with YINI](/blog/getting-started-with-yini-a-modern-human-friendly-config-format/) walks through the current syntax with examples.
- [Historical and rejected syntax](/refs/rationale/#d3-rejected-ideas-or-alternatives) explains other ideas YINI considered and why they were dropped.
