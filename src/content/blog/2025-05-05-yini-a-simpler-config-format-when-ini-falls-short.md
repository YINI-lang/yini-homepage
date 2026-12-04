---
title: 'Say hi to YINI — A Simpler Config Format, When INI Falls Short'
description: 'Why I created YINI, an INI-inspired configuration format with typed values and nested sections. Compare short examples in YINI, JSON, and YAML.'
slug: 'yini-a-simpler-config-format-when-ini-falls-short'
pubDate: '2025-05-05'
updatedDate: '2026-12-04'
author: 'Marko Seppänen'
category: 'start-learning'
tags:
    - configuration
    - language-design
featured: true
draft: false
---

> Originally published on [Medium](https://medium.com/@marko.seppanen/yini-a-simpler-config-format-when-ini-falls-short-9ed9f5528237) ↗ on May 5, 2025.
>
> Updated December 4, 2026, for YINI Specification 1.0.0 RC 7.

During one of my projects, I needed a configuration format. Naturally, I thought of INI - it's simple and familiar. But as I dug deeper, I realized: INI doesn't actually have a formal specification. That became a problem. I needed something consistent, structured, and formally defined.

So I explored the usual alternatives: JSON, YAML, TOML…

Each had strengths, but I found a small practical gap that none quite filled - especially for the needs of my project. I wanted something:
- Simple and lightweight
- Human-friendly to read and write
- Capable of handling structured data
- But not overly complex or verbose

That's when yet another INI was born - say hello to YINI!

## But why? What exactly..??

✅ **I wanted something INI-like**, but with a clear structure, built-in types, and an actual specification.

- Strings must be quoted, in either `"` or `'`.
- Booleans are case-insensitive. `True`, `ON`, and `yes` all mean `true`.
- `/END` marks the end of the document. It's only required in strict mode and optional in lenient mode.
- Sections can nest without repeating the names of their parent sections. This works in a similar fashion to Markdown headings, but YINI uses `^` by default due to `#` starts a comment.

✅ JSON's types were just right - but I needed something less noisy and more writable by hand, and **without the need to quote all keys all the time**.

**So this JSON:**

```json
{
  "User": {
    "name": "Alice",
    "age": 28,
    "active": true
  }
}
```

**Can be written in YINI like:**

```yini
^ User
name = "Alice"
age = 28
active = true

/END  // Optional in default/lenient mode
```

✅ YAML felt too complex, indentation-sensitive, and sometimes unpredictable in behavior.

**So YAML:**

```yaml
Settings:
  theme: dark
  language: en
  Display:
    resolution: "1920x1080"
    fullscreen: true
```

**Becomes in YINI:**

```yini
^ Settings
theme = "dark"
language = "en"

  ^^ Display
  resolution = "1920x1080"
  fullscreen = true

/END  // Optional in default/lenient mode
```

`^` starts a top-level section. `^^` starts a subsection. The indentation is there for readability.

✅ I liked TOML's clean structure. For this project, though I wanted nested sections (sub-section) without the need of repeating the full dotted section path (e.g `[application.section.subsection]`).

I wanted YINI to support the same basic data types as JSON (no more, no less) so that values and structure could map cleanly between the two formats.

## Catch an unfinished edit before deployment

If you leave the value blank after `active =`, lenient mode warns you and uses `null` for the missing value. Strict mode gives you an error. If you want `null` and your app accepts it, write `active = null`.

To try this, save the `User` example as `config.yini` and run this command with the [YINI CLI](/tools/yini-cli/) installed. Then remove `true` from `active = true` and run it again.

```bash
yini validate --strict config.yini
```

---

YINI was still in beta when I first published this article.

It's meant to be a lightweight, structured, and human-first configuration file format that tries to strike a pragmatic balance between simplicity and structure.

That said, there are already many excellent configuration formats out there, and 
most are great at what they do. **YINI isn't trying to replace them** - it's intended as a complement to existing formats.

📖 You can read the full [YINI Specification](/refs/specification/). The [specification repository](https://github.com/YINI-lang/YINI-spec) ↗ also includes an ANTLR4 grammar.

Feedback is warmly welcome - ideas, criticism, questions, or use cases. I'd love to hear your thoughts.

Thanks for reading!
 - M. Seppänen (creator of YINI, Homepage: https://yini-lang.org)
