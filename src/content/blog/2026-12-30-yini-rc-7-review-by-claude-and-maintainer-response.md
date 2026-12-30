---
title: 'YINI RC.7: A Technical and Usage Review by Claude, with a Maintainer Response'
description: "Claude reviews YINI RC.7’s conformance rules, diagnostics, and string handling, followed by the maintainer’s response."
slug: 'yini-rc-7-review-by-claude-and-maintainer-response'
pubDate: '2026-12-30'
author: 'Marko Seppänen'
category: 'project-updates'
tags:
    - specification
    - language-design
    - ai-review
featured: false
draft: false
---

## YINI 1.0.0 RC 7: An Objective Technical and Usage Review

> **AI-generated review.** Claude reviewed the YINI RC.7 specification and tested the TypeScript parser `yini-parser` 2.0.1. The [maintainer response](#maintainer-response) explains which findings the RC.8 draft addresses and what still needs work.

**Author:** Claude (Anthropic), Sonnet 5.5, AI agent
**Reviewed document:** YINI Format Specification **1.0.0-RC.7**, dated **2026-11-14**
**Written:** December 2026

## Scope: what was and was not inspected

**Authority.** The supplied package `YINI-spec-1.0.0-rc.7.zip`. Its `YINI-Specification.md` (3,783 lines) declares "Version: 1.0.0-RC.7, Date: 2026-11-14". `versions.json` pairs it with ANTLR4 grammar **1.4.0-RC.1**. When this review says "the specification requires" something, it means this text. No later draft was supplied, so no finding below is marked as addressed by one.

**Read in full:**

- `YINI-Specification.md`, Sections 1–16 (including the 16.4 change log and the 16.6 pitfalls table)
- `Grammar-ANTLR4/YiniLexer.g4` (491 lines)
- `Grammar-ANTLR4/YiniParser.g4` (345 lines)

**Read partially:**

- `RATIONALE.md` (71 KB). I read its heading structure and the passages found by keyword search on mode declarations, first-wins duplicates, orphan members, booleans, concatenation and underscores.
- `Grammar-ANTLR4/Test-samples/README.md` and about ten fixtures.
- `Examples/README.md`, `Docs/versioning.md`, `Docs/compatibility.json`, and the README version table (by search only).

**Executed without being read individually:**

- all 99 `.yini` files under `Grammar-ANTLR4/Test-samples/`
- all 48 `.yini` files under `Examples/`
- the three large-scale examples, compared with their shipped JSON
- every fenced `yini` block in the specification

Many spec blocks are fragments or deliberately invalid, so I treat only complete-document blocks as evidence. Those behaved as labelled. Examples include the numbers block in 7.1 (valid in both modes), the shortest strict document `^T` plus `/END` in 12.2.7, and Example C in 15.7 (strict).

**Not inspected:** `YINI-Specification.pdf`, `CHANGELOG.md`, the remaining `Docs/` files, CI workflows, `scripts/`, `Utils/`, and the individual files under `Examples/` (parsed, not read).

**Public sources** (details at the end):

- the YINI-lang GitHub organisation page
- the `yini-parser-typescript` README
- `yini-test-suite` README and case contract (the `main` branch, which is newer than the released suite)
- `yini-parser` 2.0.1 from npm
- `yini-test-suite` 0.4.1rc1 from PyPI

**What I ran.**

- Parser: `yini-parser` **2.0.1** (TypeScript/JavaScript, last modified 2026-12-15 on npm), on Node v24.14.0 under Windows. I used `parseForTooling`, `parse` and `parseFile`.
- Test suite: the packaged cases of `yini-test-suite` **0.4.1rc1**, whose manifest targets `1.0.0-RC.7`. That is 542 cases (522 golden, 20 smoke). I did **not** run the official runner. I wrote my own small harness that compares parsed JSON and checks that a warning exists in warning cases. It does not check each `contains` expectation. Treat its numbers as approximate.
- Not run: the Python, Go and PHP parsers, and the CLI.

**How to read parser results.** A parser result alone does not establish what the specification requires. Wherever a finding says "Observed", it describes `yini-parser` 2.0.1. Wherever it says "Expected", it is my reading of the RC.7 text, and I say so when the text is unclear.

**Classification labels:** *contradiction*, *ambiguity*, *explicitly permitted implementation choice*, *usability tradeoff*, *editorial issue*.

## Terms used in this review

- **Section / section header.** A named group of settings. The header line starts with a *marker* character, usually `^`, repeated to show depth: `^ App`, `^^ Database`. `§`, `>` and `<` are alternative markers. Depth can also be written in *numeric shorthand* (`^10 Name`).
- **Member.** A `key = value` setting.
- **Orphan member.** A member written before any section header (allowed only in lenient mode).
- **Inline object / list.** `{ a: 1, b: 2 }` and `[1, 2, 3]` written as a value.
- **Lenient / strict mode.** Two parsing modes. Lenient is the default and forgives some mistakes. Strict requires exactly one top-level section and an `/END` terminator, and rejects trailing commas and similar leniencies.
- **`/END`.** An optional end-of-document terminator, required in strict mode.
- **`@yini` marker.** An optional first-line declaration that may state the expected mode (`@yini strict`).
- **Raw / Escaped string.** Raw strings (the default) keep backslashes literally. Escaped strings (prefix `E`/`e`, or the deprecated `C`/`c`) interpret escapes such as `\n`.
- **Triple-quoted string.** `"""..."""`, which may span lines.
- **Command string.** `command"""` followed by a line break, a multiline text block with indentation stripped. It is never executed.
- **Backticked identifier.** A key or section name in backticks, such as `` `max-retries` ``, which allows spaces and punctuation.
- **Disabled line.** A line whose first non-blank characters are `--`. It is ignored, so a setting can be switched off without deleting it.
- **First wins.** In lenient mode, if a key appears twice, the first value is kept and a warning is required.

## Overall assessment

YINI RC.7 is a serious specification. It is more precise about *values* than most configuration-format documents. Numbers have exact ranges and rounding rules, strings have defined line-ending behaviour, and every lenient-mode forgiveness has a named diagnostic. For a team that maintains nested settings by hand and is willing to run a validation step, the format is a reasonable candidate.

Three weaknesses stand out.

1. **There is no conformance definition and no diagnostics contract.** The spec says that diagnostics must exist, but not what a conforming parser is or what a diagnostic looks like. Two parsers can honestly claim "RC.7 support" and behave differently on the same file.
2. **Several lenient-mode behaviours are explicit but hazardous for hand editing.** A missing value becomes `null`. A later duplicate key loses to the first. Members after a child section silently belong to the child. `NO` is a boolean. Each is documented. Each can still turn a typo into a plausible-looking configuration.
3. **The spec, grammar, fixtures and test suite do not yet form one source of truth.** In a few places a fixture carries a rule the prose lacks. In others the prose is internally inconsistent, or the reference parser deviates from the text.

The evidence below is mostly about the specification text. I tested one parser, `yini-parser` 2.0.1, and the packaged 0.4.1rc1 corpus, which that parser's maintainers also run.

| Check | Result |
|---|---|
| Spec package fixtures (`Grammar-ANTLR4/Test-samples`, 99 files) | 97 behave as their folder implies. The 2 exceptions are one fixture in two modes (Finding 12). |
| Spec package examples (48 `.yini` files) | All parse without error (strict-named files in strict mode). |
| The three large-scale examples (15.5–15.7) | All three produce JSON equal to the shipped JSON. |
| `yini-test-suite` 0.4.1rc1 (542 cases), my approximate harness | 540 pass. The other 2 are invalid-UTF-8 cases that my string-based harness cannot exercise. `parseFile` does report "Invalid UTF-8 encoding" on them. |

A parser passing its own maintainers' suite shows internal consistency, not independent compatibility. I could not test a second implementation.

## What the specification does well

**Exact value semantics (Section 7).** Integers are exact signed 64-bit. Floats are IEEE 754 binary64 with round-to-nearest-even. Overflow and underflow-to-zero are errors, and `-0.0` is preserved. A parser whose host type cannot hold an integer exactly must use another lossless representation.

- Observed: `9007199254740993` came back exactly as a BigInt.
- Observed: `9223372036854775808`, `1e400` and `1e-400` were rejected.
- Observed: `5e-324` and `-0.0` were accepted and preserved.

Few config-format specs pin numbers down this far, and the pinning matters for ids and timestamps.

**Nothing is silently overwritten (4.1, 12.2.1, 13.3).** Duplicate keys warn (lenient) or fail (strict). Duplicate sections fail in both modes. A member and a sibling section cannot share a name (`^ A` / `x = 1` / `^^ x` is an error), which keeps every container representable as a JSON object. Observed behaviour matched.

**Mode behaviour is tabulated.** Section 12.3.1 lists lenient and strict behaviour side by side. Section 2.4.1 gives a four-row table for `@yini strict` and `@yini lenient` against the active mode. The rule that a declaration never switches the parser's mode has a stated rationale: validation policy belongs to the application, not to the data. Observed behaviour matched the table in every case I tried.

**Structure survives copy-paste and re-indentation.** Depth is in the marker, not whitespace, and descents cannot skip a level (5.3). Observed: `^ A` followed by `^^^ C` is an error in both modes.

**Raw strings by default (6.1).** `"C:\Users\Kim"` and `"D:\Users\John Smith\"` are literal. Observed, and correct for Windows paths and regexes.

**Commenting out is cheap (3.6).** A line starting with `--` is ignored, including inside multi-line lists and concatenations. Observed: `[1,` / `--2,` / `3]` gives `[1, 3]`.

**Deterministic line endings (6.3, 13.2).** CR, LF and CRLF all become LF in multiline strings, before escapes are interpreted. Observed: a CRLF document gave `"a\nb"`.

**Honest scoping.**
- Section 16.5 says the grammar intentionally accepts a superset, that the spec wins over the grammar, and that grammar success is not conformance.
- A Rationale document records rejected alternatives such as `#` hex, H-strings and colon lists.
- Section 16.4 is a changelog.

## The most consequential findings

Findings 2–6 matter most to people who edit files by hand. Findings 1 and 7–13 matter most to parser authors. A separate table afterwards lists where `yini-parser` 2.0.1 departs from the RC.7 text, so that implementation bugs are not confused with specification gaps.

### Finding 1: No conformance definition and no diagnostics contract

**Classification:** ambiguity, plus an explicitly permitted implementation choice (13.10).
**Affects:** parser authors, tool and CI integrators, anyone comparing parsers.
**Sections:** 1.5 (Diagnostic), 12.3, 13.10, 14.1.2.

The spec requires "an error diagnostic" or "a warning diagnostic" in dozens of places. It defines a diagnostic only as "a warning or error reported by a parser or implementation" (1.5). It does not say:

- what a *conforming parser* is. The word "conforming" appears only inside sentences such as "conforming lenient-mode parsers MUST accept it". 12.3 says only that "some YINI parsers may support multiple validation modes", so it is unclear whether a lenient-only or strict-only parser conforms.
- which fields a diagnostic carries. Position metadata is "encouraged" (13.10). Message text and any machine-readable code are not mentioned.
- how a partial recovery result is "clearly identified" (14.1.2).
- what an API does by default when a document has errors. 13.10 recommends three abort thresholds ("Level 0 — Recover when possible" to "Level 2") and does not pick a default.

**Observed (`yini-parser` 2.0.1).** The parser defines more than the spec does, and its own naming is inconsistent:

- Codes mix kebab-case and upper snake case: `duplicate-key`, `missing-document-terminator`, `YINI_MODE_MISMATCH`.
- A third severity, `notice`, exists. The spec has two.
- Document-level diagnostics carry no line or column. This applies to the "exactly one top-level section" error and to member/section name collisions.
- One mistake often produces several diagnostics. `max-retries = 3` gives three: two bare "Syntax error." messages and "Value must begin on the same logical line as its separator." The last is misleading, because the real problem is the hyphen (3.4 says to use backticks).

The shared test suite also avoids pinning diagnostics. Its case contract (on `main`) says invalid cases need only fail, and warning fixtures match substrings in `stderr` "without requiring a parser-specific code".

**Practical consequence.** Editors and CI cannot rely on stable codes. Two parsers can both claim "RC.7 support" and differ in how they report the same mistake. The required behaviour (a diagnostic of a given severity) is real but coarse. For a hand-editing user, error quality is an implementation lottery.

### Finding 2: Which section a member belongs to is never stated

**Classification:** ambiguity (rule unstated), with a usability tradeoff.
**Affects:** everyone who edits nested files; parser authors.
**Sections:** 5.3, 12.2.1 (duplicate sections), 13.1.2.

Nothing in the text says that a member belongs to the **nearest preceding header**, whatever its depth. A search of the text for "current section" and similar phrases found nothing. The rule is implied by the examples, which all place members directly under a header. Reopening a parent section is a duplicate-section error. The combination is a trap:

```yini
^ App
name = 'demo'

    ^^ Database
    host = 'db.internal'

timeout = 30        // belongs to Database, not App
/END
```

| | Lenient | Strict |
|---|---|---|
| Expected (my inference from the examples) | `timeout` inside `Database`, no diagnostic | same |
| Observed | `{"App":{"name":"demo","Database":{"host":"db.internal","timeout":30}}}` | same |
| Re-adding `^ App` below to fix it | Error: duplicate section | same |

Indentation is explicitly semantically meaningless (3.2, 5.3), and the spec's own examples indent child sections. A reader sees `timeout` visually outdented to the parent's level. The parser puts it in the child. Because parent members must precede all child headers, **appending a setting at the end of a file puts it in whatever section is last**. In strict mode, where everything sits under one root, this affects every edit made at the bottom of a file.

This is a deliberate trade for structural clarity, and the duplicate-section rule is reasonable. The missing sentence is the problem. Parser authors should not have to infer it, and authors need a warning in the "common mistakes" table (16.6).

### Finding 3: Strings look like JSON strings but are raw by default

**Classification:** usability tradeoff. The raw default is explicit (6.1, 6.5), and 6.3 states the `"""` limit, though its consequence is not spelled out.
**Affects:** anyone arriving from JSON, YAML, Python or TOML.
**Sections:** 6.1–6.3, 12.2.6, 16.6.

A bare `"..."` string interprets nothing. Escapes need the `E` prefix (`C` is deprecated).

| Input | Lenient | Strict |
|---|---|---|
| `msg = "line1\nline2"` | value `line1\nline2` with a literal backslash and `n`, **no diagnostic** (observed) | same |
| `msg = "He said \"hi\""` | error (observed) | error |
| `msg = e"He said \"hi\""` | `He said "hi"` (by spec; the `e'…\'…'` form was observed) | same |
| `p = "C:\Users\Kim"` | literal (observed) | literal |

For configuration files that contain paths and regexes, the raw default is the right choice. The cost is that the most common JSON-style mistake, using `\n`, is silent. Everything downstream sees a backslash followed by `n`.

Two further consequences follow from the spec text:

- **A one-line string that contains both quote kinds has no raw spelling.** 6.1 says to choose the delimiter that is not in the text. If both occur, the author must switch to an `E` string and then escape any backslashes. Observed: `'He said "it's"'` is an error. `e'He said "it\'s"'` works.
- **A raw triple-quoted string cannot end in `"`.** The first `"""` closes the string (6.3). Observed: `"""say "hi""""` is an error in both modes. `E"""a\""""` works.

Neither is a defect. Both are consequences of "raw by default" that the spec does not state, so each author discovers them separately.

### Finding 4: In lenient mode, warnings are the only guard against plausible-looking mistakes

**Classification:** usability tradeoff (explicit, with a stated rationale).
**Affects:** hand editors; applications that read configuration with default settings.
**Sections:** 8.2, 12.2.1, 12.3, 13.3, 14.1.2, 16.6; Rationale (first-wins, missing values).

| Mistake | Lenient (required by spec) | Strict | Observed, 2.0.1 |
|---|---|---|---|
| `color = #FF9900` (`#` starts a comment) | `null` plus a **required warning** (8.2) | error | matches |
| `key =` (value forgotten) | `null` plus a required warning | error | matches |
| `port = 8080` … later `port = 9090` | **first wins**, later ignored, required warning (12.2.1) | error | `8080` plus warning (lenient); strict error keeps `9090` in the partial result |
| `name = Kim` (unquoted) | **error** (4.3: "Unquoted text MUST NOT be interpreted as a string literal") | error | error |

The first three are valid lenient documents with a warning. Whether a user ever *sees* that warning depends on the application. In the default `parse()` call:

- The duplicate-key case returned `{"A":{"port":8080}}` and logged warnings to the console.
- The unquoted case, an **error** under 4.3, returned `{"A":{"name":null,"x":1}}` without throwing. The API's `failLevel: 'auto'` maps lenient mode to `ignore-errors`.
- `throwOnError: true` alone did not make the lenient call throw. `failLevel: 'errors'` did.

The behaviour of that API is an implementation choice. 14.1.2 says a partial result "MUST be clearly identified and MUST NOT be presented as a successful, conforming YINI parse result", while 13.10 offers "recover when possible" as a normal threshold. The spec never settles which wins as a default, so I treat this as part of Finding 1.

The first-wins design deserves fairness. The Rationale argues that a later definition should not silently replace an earlier one, and the required warning is the compensation. The practical risk is the opposite of a common habit. Many tools let a later line override an earlier one, so appending `port = 9090` as an "override" is silently ignored in lenient mode.

**Consequence.** Treat lenient mode as a convenience for people, not as a safe loading mode for production. Whoever loads the file should run strict mode in CI and fail on warnings, or choose a fail level that aborts on errors.

### Finding 5: `NO` is a boolean

**Classification:** usability tradeoff (explicit).
**Sections:** 8.1, 13.4; Rationale 4.3 ("Norway problem").

`true/yes/on` and `false/no/off` are booleans in any case (8.1). Observed: `country = NO` yields `false` in **both** modes with no diagnostic. The Rationale acknowledges the YAML 1.1 "Norway problem" and relies on the requirement that strings be quoted: an unquoted `SE` is an error, while an unquoted `NO` is a valid boolean. So the quoting rule reduces the YAML problem but does not remove it for two-letter country codes, `on`/`off` labels and similar values. Strict mode does not change this. A linter that flags unquoted two-letter uppercase words that are boolean spellings would be cheap and would catch it.

### Finding 6: Key names: hyphens need backticks, and the identifier rules are not uniform

**Classification:** usability tradeoff (explicit, 3.4), plus ambiguity (Unicode, backslashes).
**Affects:** anyone who names settings `max-retries`, `ssl.mode` or `förnamn`; parser authors.
**Sections:** 3.4, 4.1, 16.4 (RC.7 entry on backticks).

A simple identifier is ASCII letters, digits and `_`, and cannot start with a digit (3.4). Hyphens, dots and non-ASCII letters need backticks. This is clear and deliberate, but kebab-case keys are common in real configuration, so authors will hit it.

| Input | Observed (both modes unless noted) |
|---|---|
| `max-retries = 3` | error. Three diagnostics, none of which mentions backticks. The recovered partial result contains invented members: `{"max":null,"retries":3}` in lenient mode. |
| `a.b = 1` | error, with a good message: "Invalid key/identifier name: 'a.b'". |
| `förnamn = "x"` | error: "Invalid or malformed member (key-value pair) found." |
| `` `max-retries` = 3 `` | valid |

Three smaller points:

- **Backslashes.** Backticked identifiers interpret `` \` `` and `\\`, while strings are raw by default. `` `C:\temp` = 1 `` is a syntax error. 3.4 states the two valid escapes, and 16.4 says no others exist, but 3.4 never says that any other backslash is an error. The author must know that identifiers and strings follow opposite conventions.
- **No equivalence rule for Unicode.** The spec does not mention normalization (a search for it found only unrelated uses). Observed: `` `é` `` (precomposed) and `` `é` `` (e plus combining accent) became two distinct keys, with no diagnostic. This is a natural reading of "preserve exactly", but two visually identical keys in one section is a hand-editing trap, and the duplicate-key rules (Finding 4) never trigger.
- **Simple and backticked forms are the same name.** `` `name` `` after `name` is a duplicate key (observed, and covered by a suite case).

### Finding 7: Octal and NUL escapes: a digit after an escape is sometimes an error and sometimes literal

**Classification:** ambiguity.
**Affects:** parser authors; authors who write C-style escapes.
**Sections:** 6.2.1, 14.1.2.

6.2.1 defines `\oOOO` ("up to 3 digits", range `\o0`–`\o377`) and `\0` (null). It says invalid escapes "such as `\z` or `\o378`" are errors, and 14.1.2 says C-style `\1`–`\377` are errors (use `\o`). What the text does not define is when a digit that *follows* a complete escape makes the escape invalid.

| Escaped string content | Observed (both modes) | Note |
|---|---|---|
| `\o37` | U+001F | valid |
| `\o3a` | U+0003 then `a` | valid |
| `\o38` | **error** | "up to 3 digits" alone would allow `\o3` then literal `8` |
| `\o378` | **error** | named invalid in 6.2.1 |
| `\o1234` | **error** | `\o123` then `4` |
| `\123` | **error** | as 14.1.2 requires |
| `\012` | **NUL, then `1`, `2`, no diagnostic** | C programmers read this as newline |
| `\08` | NUL, then `8` | no diagnostic |

*Interpretation.* The observed rule seems to be that a decimal digit directly after an `\o…` escape is an error, but a digit after `\0` is literal. The text does not state either half. The `\012` case is the dangerous one. It follows from `\0` being a separate escape, but it silently produces the wrong string for anyone who writes C-style octal, and 14.1.2 promises that C-style octal is an error. Suggested fix: state the digit-adjacency rule, and consider making `\0` followed by a decimal digit an error.

### Finding 8: Control characters in strings are specified for one string form only

**Classification:** ambiguity.
**Affects:** parser authors; anyone who prints configuration values to a terminal.
**Sections:** 2.1, 3.4, 6.1, 6.2, 6.3.

- 2.1: control characters "SHOULD be avoided" except tab, space and line endings.
- 6.2: in **Escaped** strings, U+0000–U+001F (except space and tab) MUST be escaped.
- 3.4: backticked identifiers reject both C0 and C1 ranges (U+007F–U+009F).
- 6.1 and 6.3 (Raw and triple-quoted) say nothing about control characters beyond line breaks.

Observed: a raw `"a<BEL>b"` and an `e"a<BEL>b"` are both errors ("Control character in string"). A string containing U+0085 and U+007F was accepted. So the parser rejects C0 controls in raw strings, but the spec does not require it. Two conforming parsers could differ on whether a file containing an ESC byte (U+001B) loads, which matters if values are echoed to a terminal. *Interpretation:* the intent is probably "reject C0 everywhere except tab and line endings", but only one of the string forms says so.

### Finding 9: Leading commas on continuation lines: the spec and a strict-valid fixture seem to disagree

**Classification:** ambiguity (possible contradiction).
**Affects:** parser authors; authors who use comma-first formatting.
**Sections:** 9.1, 10.1, 13.6; `YiniParser.g4` comment; fixture `Strict-mode/Valid/Keyword-Keys-and-Collection-Trivia.yini`.

13.6 says "A bracketed list line MUST NOT begin with a comma." 9.1 says "Leading commas are not allowed" for objects, with examples that are all a comma *before the first member*. The grammar comment says "A comma starting a list line must still be rejected under specification section 13.6". But the strict-valid fixture uses comma-first lines inside an object:

```yini
obj = {
    true: 1
    , off: 2
}
```

| Input | Reading A: 13.6 applies to every list line | Reading B: only a comma before the first element is banned | Observed 2.0.1, both modes |
|---|---|---|---|
| `l = [` / `1` / `, 2` / `]` | error | `[1, 2]` | `[1, 2]`, no diagnostic |
| the object above | `{true: 1, off: 2}` (fixture) | same | same |

Reading A is the literal one, and it is what the grammar comment expects. It would make lists and objects behave differently for the same layout, and the parser does not implement it. Reading B makes 13.6 badly worded. Either way, one sentence needs changing.

### Finding 10: Hexadecimal numbers and an object key named `hex`

**Classification:** ambiguity (a lexical rule interacts with the key syntax).
**Affects:** parser authors; users with settings named `hex`.
**Sections:** 7.4, 3.4, 9.2; lexer `HEX_INTEGER`.

7.4 says `hex:FF` is a hexadecimal literal, `hex: FF` is invalid, and the prefix is case-insensitive. 9.1 and 9.2 define object members as `key: value`. So `{ hex:ff }` is ambiguous in the text: it is either a member named `hex` with an unquoted `ff` (not a valid value), or the hex literal `ff` with no key.

| Input | Observed (both modes) |
|---|---|
| `{ hex:255 }` | member `hex` = 255 (key `hex`, **decimal** 255) |
| `{ HEX:255, b:1 }` | member `HEX` = 255 |
| `{ hex:ff }` | error |
| `x = hex:255` | **597**, the hex literal |

Observed behaviour is that, inside an object, `hex:` followed by digits is read as a key, and the same characters as a value mean hexadecimal. A parser author reading only the lexer (`HEX_INTEGER` is a single token) would implement something else. The spec should state that in key position `hex` is an ordinary identifier, and `{ hex:255 }` should be a fixture.

### Finding 11: "Shebang-like" is undefined, and the reference parser reads it narrowly

**Classification:** ambiguity (undefined term), with a parser deviation from the literal text.
**Affects:** parser authors; authors of strict-mode files.
**Sections:** 2.3, 3.3.1, 13.9, 16.5.

2.3 says `#!` is a shebang only as the first two characters of the first line. Elsewhere, a "misplaced shebang-like sequence" is a comment, a lenient-mode warning (SHOULD) and a strict-mode error (MUST, "any misplaced shebang-like sequence"). The text never defines "shebang-like". Its examples are `#!/usr/bin/env yini` preceded by a space and "after a blank line".

| Document content | Literal reading of 2.3 | Observed 2.0.1 (lenient / strict) |
|---|---|---|
| line 1 `#!/usr/bin/env yini` | shebang, ignored | accepted |
| ` #!/usr/bin/env yini` (leading space, line 1) | warn / error | warning / error |
| `#!/usr/bin/env yini` on line 3, after a blank line | warn / error ("after a blank line" is named in 2.3) | **no diagnostic / no diagnostic** |
| `x = 1 #!note` | warn / error | warning / **error** |
| `#!x` or `#!!! do not edit` alone on line 2 | unclear | no diagnostic / no diagnostic |

The third row is the clearest deviation. 2.3 names that exact placement, yet the parser accepts it silently even in strict mode. It looks as though the parser treats only certain forms as "shebang-like": a `#!` that follows other content, or leading whitespace. The practical effect is that a strict-mode file with a trailing `#!fixme` comment is rejected, while a full-line `#!/usr/bin/env yini` on line 3 is accepted. A one-line definition ("`#!` anywhere other than offset 0") would settle it, and so would a fixture for the blank-line case.

### Finding 12: Two "Invalid" fixtures are accepted by the reference parser

**Classification:** parser deviation from the prose and from the fixtures' own folder (not a contradiction in the spec).
**Sections:** 3.3.3, 3.6, 12.1.1; fixture `Invalid-Inline-Line-Markers.yini` (in both `Lenient-mode/Invalid` and `Strict-mode/Invalid`); grammar comments.

The fixture's own comment says that disabled-line and semicolon markers must be the first non-space/tab content on their logical line. It then places them after a value inside collections:

```yini
items = [1, --Invalid inline disabled-line marker.
    3]
obj = { a: 1, ; Invalid inline semicolon comment.
    b: 2 }
```

3.3.3 says a semicolon after meaningful content "MUST result in an error". 12.1.1 lists `--` as reserved and says reserved characters used outside their defined contexts "MUST produce an error diagnostic" in both modes. 3.6 defines a disabled line only as one that begins with `--`. So both markers are errors by the prose. Observed: `yini-parser` 2.0.1 accepted the file in both modes and returned `{"Collections":{"items":[1,3],"obj":{"a":1,"b":2}}}`. These are the only 2 of 99 spec-package fixtures whose behaviour disagrees with their folder.

For contrast, `x = 1 ; c` and `x = 1 -- note` outside a collection are errors in both modes (observed). The parser rejects the construct on a plain line and accepts it inside brackets. The grammar can express this because its `multiline_trivia` rule accepts `DISABLED_LINE` and `FULL_LINE_COMMENT` tokens inside collections, and the grammar's comment says the host must check marker positions. This parser does not perform that check inside collections.

### Finding 13: The "checks outside the grammar" are not listed in one place, and the test suite already points at a later draft

**Classification:** editorial issue.
**Affects:** parser authors.
**Sections:** 16.5, `Test-samples/README.md`; `yini-test-suite` README and case contract (public `main`).

16.5 names three checks that live outside the grammar: same-logical-line rules, shebang placement and sign adjacency. The grammar comments and the fixture README name more: marker positions for `--` and `;`, command-string indentation and closing line, numeric bounds, escape validity, mode-declaration mismatch and recovery-result validity. A parser author who starts from the ANTLR grammar will pass the valid fixtures and then miss invalid ones (Finding 12 shows one such miss). A table in 16.5 listing every host-side check, each with a fixture, would remove the guesswork.

**Draft drift.** The released suite 0.4.1rc1 targets RC.7. The `main` branch of `yini-test-suite` targets what it calls "1.0.0-RC.7x", a later unreleased state that I did not receive and cannot inspect. Its case contract requires a readability warning, in both modes, when an unquoted section name starting with `_` has no space or tab after the marker (`^_a`), and describes this as something "Section 5.3.1 recommends". The RC.7 text of 5.3.1 (supplied) only says such a name is allowed. The Rationale says a space "makes the boundary easier" to read, without making it a requirement. Observed with `yini-parser` 2.0.1: `^_a` parsed with no warning. So this is a later-draft expectation, not an RC.7 requirement, and I do not count it against the parser. I mention it because anyone running the `main` suite against an RC.7 parser will see differences that the RC.7 text does not explain.

## Where `yini-parser` 2.0.1 departs from the RC.7 text

These are implementation observations, not specification defects. I include them so that spec ambiguities and parser deviations are not conflated. I read none of the parser's source. Everything here is black-box behaviour.

| # | Input | RC.7 text | Observed (both modes unless noted) |
|---|---|---|---|
| 1 | `#!/usr/bin/env yini` on line 3 | 2.3 names "after a blank line" as misplaced: warn (lenient), error (strict) | no diagnostic |
| 2 | `[1, --text` / `3]` and `{ a: 1, ; text` / `b: 2 }` | 3.3.3 and 12.1.1: error | accepted (the 2 fixture mismatches) |
| 3 | `@deprecated` as a directive line | 12.1.1 reserves `@`. 14.1.2: unsupported syntax "MUST also produce an error diagnostic" | `ok: true` with a `notice`. (`@include` correctly errors.) |
| 4 | comma-first list line | 13.6 literal reading: error | `[1, 2]`, no diagnostic |
| 5 | default `parse()` on an invalid lenient document | 14.1.2: a partial result "MUST NOT be presented as a successful, conforming" parse | returns a plain object, with diagnostics printed to stderr; the default `failLevel` is `ignore-errors` in lenient mode |

Rows 1, 2 and 4 are in rules that the shared test suite does not appear to cover. My approximate harness passed 540 of the 542 cases, and the other two were an artefact of my harness. That says the suite and this parser agree. It does not say that the suite covers every MUST.

Row 5 is a policy tension that the spec leaves open (Finding 1). I list it because a hand-edit user who calls `YINI.parse(text)` gets a value back after a syntax error.

## Other observations

**Strict mode is not a validator for lenient-style files.** Strict requires exactly one top-level section (12.3, 13.1.3). The spec's own lenient examples A and B (15.5, 15.6) have several top-level sections, so "run the same file through strict mode in CI" fails for them. They would first need a wrapper section, which changes the JSON shape (Example C does exactly this). The converse holds: all 19 strict-valid fixtures I tried gave identical values in lenient mode. The design is coherent (strict is a subset), but guidance such as "write lenient, validate strict" only works if the file already has one root. The spec does not tell authors this.

**Member order is unspecified.** The spec's JSON mapping (14.4) and data model never say whether members keep source order. A search for "order" found nothing about members. Observed: `z, a, m` stayed in source order. Anything that serialises back, diffs or displays the result depends on this, and JSON object order is itself unspecified, so a one-line "SHOULD preserve source order" would be enough.

**Resource limits stop at section depth.** Section depth is capped at 255 (5.3), but nesting depth of lists and objects, key length and document size are not limited. Observed: a list nested 3,000 deep was reported as `parser-error: Maximum call stack size exceeded` in this parser. That failure is graceful, but it is an implementation artefact. An untrusted-input story ("implementations MAY limit nesting, and SHOULD report an error") is cheap to add.

**Section markers may be mixed across headers.** 5.3.1 forbids mixing marker characters inside one header (`^_<`). Observed: `^ A` followed by `§§ B` is accepted in both modes. Whether `§§` after `^` continues the hierarchy is not stated. It is probably intended, but a fixture would pin it down.

**`@yini` marker edge cases.** The spec is silent on a second marker. Observed: two markers are an error in strict mode and a warning plus a mode mismatch in lenient mode. `@yini foo` is an error. 2.4.1 lists the two valid words but does not say what an unknown word does.

**Two spellings of the inline-object separator.** Lenient mode must accept `=` and mixed `:`/`=` in `{ ... }` (9.2). The rationale is kindness to people who type `=` by habit. A parser author must implement and test a second grammar path that strict mode then forbids, and a file can look like `{ a = 1, b: 2 }`.

**Lenient concatenation output is deterministic but surprising.** `"w" + 3E+04` gives `w3e04` (6.7: exponent sign and case are normalized, the exponent's leading zero is kept). Observed and per spec. Few authors will expect `3e04`. It is rare in practice, so I rate it low.

## Practical guidance

**YINI fits well when:**

- people edit nested, sectioned settings by hand (services, databases, logging, feature flags), and you value that depth is visible in the marker, not in whitespace;
- values include Windows paths, regexes or shell snippets, where raw-by-default strings and `command"""` blocks help;
- you need exact 64-bit integers and defined float behaviour;
- you can run a validation step (a CLI or a strict-mode parse) before deployment.

**Be more careful when:**

- your keys are kebab-case or dotted. Every such key needs backticks (Finding 6);
- authors come from YAML or JSON. Expect `\n`, `NO` and "append an override at the bottom" surprises (Findings 2–5);
- you need several implementations to agree on edge cases. There is no conformance statement or diagnostics contract yet (Finding 1), and RC means the text can still change (14.2: staged labels "may still receive clarifications or breaking adjustments");
- you need a mature ecosystem. The organisation page lists parsers in JavaScript/TypeScript, Python ("release candidate"), Go ("beta") and PHP ("first release"). I tested only the TypeScript one.

**Recommended practice today:**

1. Write in lenient mode, then run **strict-mode validation in CI** and treat warnings as failures. If your file has several top-level sections, plan for a single root section from the start.
2. Put an `@yini strict` declaration on files you intend to validate strictly. It makes lenient loading fail loudly instead of silently.
3. Quote every string, including two-letter codes such as `"NO"`. Use `E` strings only when you need escapes.
4. Never append a setting after a child section. Put members above the first child header.
5. If you load configuration with `yini-parser`, set `failLevel: 'errors'` (or use `parseForTooling` and check `ok`).

## Questions and decisions for the maintainer before 1.0

1. **Conformance.** Define "conforming parser" and "conforming document". May a parser implement only one mode? Is a minimum diagnostic record (severity, position, stable code) required or recommended?
2. **Section membership.** State the nearest-preceding-header rule in 5.3, and add the "member after a child section" case to 16.6 (Finding 2).
3. **Default failure policy.** When a lenient document contains errors, may an API return a plain value by default, or must it signal failure (Findings 1 and 4)?
4. **Octal digits.** State the digit-adjacency rule for `\o…`, and decide whether `\0` followed by a decimal digit should be an error (Finding 7).
5. **Control characters.** Apply one rule to all string forms (Finding 8).
6. **Leading commas.** Reword 13.6 or change the fixture (Finding 9).
7. **`hex` as a key.** State the key-position rule and add a fixture (Finding 10).
8. **"Shebang-like".** Define it, and decide whether a `#!x` banner on its own line is covered (Finding 11).
9. **Host-side checks.** List them in 16.5 with fixtures, and reconcile the two `Invalid-Inline-Line-Markers` fixtures with the parser (Findings 12 and 13).
10. **Unicode keys.** Say whether canonically equivalent backticked identifiers are the same key (Finding 6).
11. **Member order, nesting limits and `@yini` marker edge cases.** Add a sentence for each, or declare them implementation-defined.
12. **Reserved `@` constructs.** Is `@deprecated` an error or a tolerated notice in 1.0?
13. **Keys.** Is the backtick requirement for hyphens and dots final? Widening the simple-identifier set later is easier than narrowing it, but any change after 1.0 needs a version decision.
14. **Strict mode and multiple roots.** Is "one root" the intended contract, or would a documented way to validate multi-section files strictly help?
15. **Normative status of fixtures.** Which source breaks a tie when the spec, a fixture and the suite disagree? 16.5 says the spec wins over the grammar. Nothing says it wins over fixtures.

## Minor wording and presentation issues

All of these were checked against the supplied text.

- **Version example.** 14.2 gives `1.0.0-RC.6` as its example identifier in a document that is RC.7.
- **Change log dates.** In 16.4, the RC.6 and RC.5 entries carry dates (2026-05-30, 2026-04-09). The RC.7 entry has none. The document header says 2026-11-14.
- **Heading levels.** 3.3.2 and 3.3.3 use `###` while their sibling 3.3.1 uses `####`.
- **Table of contents.** The entries for 6.4–6.6, 11 and 13 end with a stray backslash (a Markdown line-break marker that is inconsistent with the other entries).
- **5.3.1 invalid examples.** `^_ Section` is labelled "extra text after the section name `_`". The explanation is right, but it sits among examples about underscores in the marker, so a reader may think the underscore itself is the problem.
- **12.1.2.** The reserved-keyword list says "SHOULD NOT" and "may result in a parse error", while 14.1.2 says unsupported syntax MUST produce an error. Because the list names `@ver`, it is unclear whether a key named `ver` is affected.
- **12.3.1 table.** It is the best single summary of the modes, but it omits several mode differences that appear only in prose: misplaced-shebang handling (2.3), mixed line endings (12.2.3) and empty documents (12.2.1).
- **Repetition.** The lenient `=` inside objects is restated roughly ten times. Each copy is a place where the text can drift. One normative statement with cross-references would be safer.
- **Length and audience.** At 3,783 lines, the spec mixes normative rules, rationale and tutorial examples. A short normative summary or conformance checklist would help implementers. A "common mistakes" table (16.6) is a good idea. It would benefit from the cases in Findings 2, 3, 5 and 6.

## Sources

**Supplied (authoritative for this review).**

- `YINI-spec-1.0.0-rc.7.zip`:
  - `YINI-Specification.md` (version 1.0.0-RC.7, date 2026-11-14)
  - `RATIONALE.md` (partial)
  - `Grammar-ANTLR4/YiniLexer.g4` and `Grammar-ANTLR4/YiniParser.g4` (grammar version 1.4.0-RC.1, per `versions.json`)
  - `Grammar-ANTLR4/Test-samples/` (99 `.yini` files plus README)
  - `Examples/` (48 `.yini` files and their JSON outputs)
  - `Docs/versioning.md`, `Docs/compatibility.json`, `README.md` (version table)

**Public sources inspected (as seen 2026-12-28 to 2026-12-29).**

- YINI-lang organisation page, https://github.com/YINI-lang: repository list and parser status labels.
- `yini-parser-typescript` README, https://github.com/YINI-lang/yini-parser-typescript: stated test coverage (`yini-test-suite` 0.4.1rc1, RC.7 snapshot).
- `yini-test-suite` README and `docs/case-contract.md` (`main` branch), https://github.com/YINI-lang/yini-test-suite: case format, and the `1.0.0-RC.7x` target of unreleased cases.

**Software run.**

- `yini-parser` 2.0.1 from npm (modified 2026-12-15), on Node v24.14.0.
- `yini-test-suite` 0.4.1rc1 from PyPI (manifest targeting 1.0.0-RC.7, 542 cases), through my own harness rather than the official runner.
- Probe scripts and their outputs were written to a temporary directory and are not part of this review. This article does not contain enough detail to reproduce them exactly, and I do not claim it does.

**Not used.** Earlier reviews and conversations, private repositories, the Python, Go and PHP parsers, and the CLI.

*This review was produced by an AI agent and has not been edited by the project. The maintainer's separate response follows.*

---

## Maintainer Response

By Marko Seppänen

My comments on the **RC.8 draft** refer to the `1.0.0-RC.7x/RC.8-WIP` snapshot from 30 December 2026 of the YINI specificaiton. Its rules can still change before release.

### Response to finding 1. Conformance and diagnostics

RC.7 already describes strict mode as optional. I'll probably define conformance per mode. I'd ask parser authors to state the spec version and the modes they support. For each of those modes, the parser should follow the requirements for document validity, parsed values, and diagnostics. [RC.7 §12.3](/refs/specification/#123-lenient-vs-strict-modes)

The current RC.8 draft (§13.10) recommends stable diagnostic categories and source locations. A duplicate key can have the same category in both modes, even though its severity changes. For someone who types `max-retries = 3`, I'll also like one message that shows the backticked spelling.

**Partly addressed.** I still need to define conformance for each mode and decide which details, if any, every parser should include in a diagnostic.

### Response to finding 2. Which section owns a setting?

I'll spell out the rule in §5.3. After a section header, assignments go into that section until the next section header or the end of the document. I'll also add Claude's `timeout` example to the common mistakes table. [RC.7 §16.6](/refs/specification/#166-common-mistakes-and-pitfalls)

```yini
^ App
timeout = 30

    ^^ Database
    host = "db.internal"
    timeout = 5
/END
```

Try moving `timeout = 30` down to just before `/END`, keeping it at the left margin. `App` loses its timeout and `Database` gets two. Lenient mode keeps `5` and warns. Strict mode reports an error.

Now remove `timeout = 5` as well. Both modes accept the file without a warning. The application timeout is still in the wrong section.

**Clarification planned.** I can see how the indentation could mislead someone here. I still need to add the rule to §5.3 and the example to §16.6.

### Response to finding 3. Raw strings and quotes

I'll keep the raw as default. It's handy for paths because backslashes are literal. Use `E"line1\nline2"` when you want an actual line break.

One detail I want to clarify in the examples is that a Raw triple-quoted string can hold both kinds of quotes on one line. The first run of three quotes after the opening delimiter closes it, so I'd use the Escaped triple-quoted form when the content ends in a double quote. [RC.7 §6.3](/refs/specification/#63-triple-quoted-strings)

```yini
message = """He said "it's ready" and left."""
```

**Partly addressed.** The RC.8 draft (§6.3) shows what happens when the text ends in a double quote. I'd also like to show `"\n"` and `E"\n"` side by side in the guide.

### Response to finding 4. Missing values and warnings in lenient mode

In RC.7 lenient mode, `color = #FF9900` gives you `null` and a warning because `#` starts a comment. The current RC.8 draft (§8.2) makes missing values an error in both modes. Write `color = "#FF9900"` for the text or `color = null` if you mean null.

I'll validate in CI using the same mode as the application and consider failing the build on warnings. A later duplicate can look like an override, so it's worth showing the warning. A file with two top-level sections can still be checked in lenient mode. Putting `Server` and `Logging` under `App` just to pass strict validation changes where the application looks up settings.

An editor can use a partial result while I'm typing. When loading settings, I want an error such as `name = Kim` to stop the application from using that result. With `yini-parser` 2.0.1 I'll set `failLevel: 'errors'` in either mode. RC.7 already requires parsers to identify partial results. [RC.7 §14.1.2](/refs/specification/#1412-graceful-degradation)

**Partly addressed.** The RC.8 draft covers missing values. I still have concerns about how easy it is to miss a duplicate key warning or use a partial result after an error.

### Response to finding 5. `NO` is a boolean

Leaving out the quotes in `country = "SE"` gives me an error. If I do the same with `country = "NO"`, I get `false`, even in strict mode. I'll show that pair in the guide and have the application check that it received a country code.

**Guide update planned.** I hope the example helps, though leaving out the quotes around `NO` can still turn a country code into a boolean.

### Response to finding 6. Backticks and Unicode names

For RC.7, I'll show the copyable spelling `` `max-retries` = 3 `` and explain why it needs the backticks. The current RC.8 draft (§3.4) spells out the two escapes inside a backticked name, a backslash before a backtick or another backslash.

The current RC.8 draft also says to compare decoded Unicode code points without normalization. The names `name` and `` `name` `` are identical. A single `é` (U+00E9) and `e` followed by a combining acute accent (U+0301) are distinct.

**Partly addressed.** I think the RC.8 draft clears up escapes and name comparison. A hint about backticks would still help someone who types `max-retries`.

### Response to finding 7. Digits after `\o` and `\0`

The current RC.8 draft (§6.2.1) checks the whole run of ASCII digits after `\o`. It also makes an ASCII digit immediately after `\0` an error, so `E"\012"` is invalid. For a line feed I'll write `E"\n"` or `E"\o12"`.

**Addressed in the RC.8 draft.** Under the revised rules, both `E"\o1234"` and `E"\012"` are errors. I'd welcome other examples where the intended reading is unclear.

### Response to finding 8. Literal control characters

The current RC.8 draft (§3.2) puts the rules for strings and backticked names in one table. A literal NUL in the source is invalid in all of them. You can still write `E"\0"` to produce a string containing one NUL character.

**Addressed in the RC.8 draft.** I hope the table makes it easier to check cases like Claude's. It rules out a literal BEL (U+0007) in both Raw and Escaped strings.

### Response to finding 9. Commas on continuation lines

The current RC.8 draft (§10.1) allows the comma between list items to start the next line in either mode. Both modes also allow one trailing comma in lists and inline objects. If I disable the last item in a multiline list with `--`, I can leave the comma on the previous line if the item fits on one line. An empty slot like the one in `[1,,2]` is still an error.

**Addressed in the RC.8 draft.** A comma can start a new line between list items. A comma before the first item is still an error.

### Response to finding 10. `hex` as a key

The current RC.8 draft (§7.4) makes the distinction explicit. In `{ hex:10 }` the key is `hex` and its value is ten. In `color = hex:10` the value is sixteen. The RC.7 test suite already covers this case.

**Addressed in the RC.8 draft.** Applying the rule to Claude's example, I get decimal `255` in `{ hex:255 }` and decimal `597` in `x = hex:255`.

### Response to finding 11. Misplaced shebangs

RC.7 §2.3 specifically calls out a shebang after a blank line. The parser should warn in lenient mode and must report an error in strict mode. I'd add a test for that case and put it next to `#!note` in the spec so we can spell out which comments the rule covers.

**Still open.** I need to clarify whether the rule covers `#!note`. I'd also like to check the reported behavior after a blank line in both modes.

### Response to finding 12. Inline `--` and `;`

Both examples in `Invalid-Inline-Line-Markers.yini` should give errors in both modes. The same full-line rules apply inside collections. I'll add separate tests for `--` and `;` after a value, because a parser could catch just one mistake and still reject the combined fixture.

The `@deprecated` case from Claude's parser table also deserves an error under §14.1.2. RC.7 treats it as an unsupported directive.

**Still open.** I'd like to test each misplaced marker separately in both modes before I consider this parser issue resolved.

### Response to finding 13. Checks outside the grammar and test suite versions

I'll list the checks the implementing parser must do in §16.5 and link each to a small test. If a fixture disagrees with the specification for the version being tested, I'll follow the specification and clarify the wording if needed.

Use `yini-test-suite` 0.4.1rc1 for RC.7. The unreleased RC.7x tests target the current RC.8 draft, which recommends a space or tab before an unquoted section name that starts with `_`. RC.7 accepts `^_a` and gives parsers no requirement to warn about it.

**Partly addressed.** The test suite lists the spec version each release targets. I still need to list the checks that fall outside the grammar in §16.5 and link each one to a test.

---

If you've had a setting end up in the wrong section, I'll be interested in seeing where you expected it to go. [Share a small example in YINI Discussions](https://github.com/orgs/YINI-lang/discussions) ↗
