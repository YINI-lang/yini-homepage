---
title: 'YINI format: RC 7 Is Here! A New Specification, Updated Parsers, and CLI'
description: 'YINI 1.0.0-RC.7 arrives with an updated specification, TypeScript and Python parsers, and a CLI for validating and converting configuration files.'
slug: 'yini-format-rc-7-is-here-a-new-specification-updated-parsers-and-cli'
pubDate: '2026-11-15'
updatedDate: '2026-12-01'
category: 'project-updates'
tags:
    - specification
    - parsers
    - tooling
featured: false
draft: false
---

## YINI format: RC 7 Is Here!

> Originally published on [DEV Community](https://dev.to/marko_kseppnen_6250a7f/yini-format-rc-7-is-here-a-new-specification-updated-parsers-and-cli-1ab0) ↗ on November 15, 2026.
> Updated on December 1, 2026, for YINI Specification 1.0.0-RC.7.

Good news for anyone following the YINI project!

I'm happy to announce that **YINI 1.0.0 Release Candidate 7 (RC 7)** is now released, along with new versions of the official TypeScript and Python parsers and the YINI command-line tool.

This is another step towards YINI 1.0.0, and a milestone in making the format and its surrounding tools work consistently together.

If you're new to YINI, here's a quick introduction.

## What is YINI?

YINI (Yet another INI) is an open-source configuration file format designed to be easy for humans to read and write, while keeping its structure clear and predictable for software.

It takes inspiration from INI, JSON, C-like languages, Python, and other familiar formats, but follows its own approach: simple key-value pairs, explicit nested sections, and no dependence on indentation.

Save this example as `config.yini` in your working directory.

```ini
@yini

^ Application
name = "My Awesome App"
version = "1.0.0"
debug = true

    ^^ Server
    host = "localhost"
    port = 8080

    ^^ Database
    host = "localhost"
    port = 5432
    enabled = true

    ^^ Features
    enabled = ["search", "logging", "notifications"]

/END
```

The `^` markers define the section hierarchy. One `^` starts a top-level section, two `^^` start a nested section, and so on.

Indentation is entirely optional and is only there to make the file easier to read.

The idea behind YINI is simple: **configuration files should remain easy to understand, even as they grow.**

## What's new with RC 7?

The [YINI specification](/refs/specification/) has reached its seventh release candidate.

**Upgrading from RC 6?** Look for sections with the same name under the same
parent. For example, if `^ Application` contains two `^^ Server` sections,
combine their settings into one `^^ Server` section. If both sections set
`port`, choose the value you want to keep. RC 7 treats the repeated section
as an error in both strict and lenient mode.

In new files, use `0b` for binary numbers and `E` for escaped strings. The
older `%` and `C` prefixes still work in RC 7, but both are deprecated.

## 📦 Updated TypeScript and JavaScript parser

The official [YINI parser for TypeScript and JavaScript](/tools/yini-parser-ts/) has been updated to support RC 7.

This means you can use the latest YINI format directly in your Node.js applications, scripts, and developer tools.

Install or update it with npm:

```bash
npm install yini-parser@2.0.0
```

And use it in your project:

```typescript
import YINI from 'yini-parser';

const config = YINI.parseFile('config.yini');

console.log(config.Application.Server.port);
// 8080
```

The TypeScript parser is the primary implementation of YINI and continues to play an important role in the development of the format and its tooling.

## 🐍 Updated Python parser

The official [YINI parser for Python](/tools/yini-parser-python/) has also been updated to align with RC 7.

This makes it easier to use the same YINI configuration files across different programming languages.

With Python 3.10 or later, install the release candidate from PyPI.

```bash
python -m pip install "yini-parser==1.0.0rc2"
```

Then load your configuration:

```python
from yini_parser import load

config = load("config.yini")

print(config["Application"]["Server"]["port"])
# 8080
```

Whether you're writing a small Python script, building an application, or working on automation tools, you can now work with the latest YINI specification.

## 🛠️ Updated YINI CLI

The official [YINI CLI](/tools/yini-cli/) has also been updated for RC 7.

The CLI is a handy tool for working with YINI files without having to write any application code.

You can use it to:
- Validate configuration files.
- Parse and inspect YINI files.
- Convert YINI into JSON, YAML, JavaScript, or XML.
- Read individual configuration values directly from the terminal.

With Node.js 22 or later, open a terminal in the folder where you saved
`config.yini`. Run these commands to validate the file in strict mode and
read the server port.

```bash
npx yini-cli@2.0.0 validate config.yini --strict
npx yini-cli@2.0.0 get config.yini Application.Server.port
```

Validation should pass, and the second command should print `8080`.

You can use the same commands in shell scripts and CI pipelines.

## What's next for the YINI ecosystem?

The Go parser was still in alpha when RC 7 was announced.

**December 1, 2026 update.** The Go parser has since reached `v1.0.0-beta.1`,
which targets RC 7.

Some of the next steps include:
- Bringing the official YINI syntax highlighting up to date with RC 7, including the Visual Studio Code extension.
- Continuing to improve the shared test suite and compatibility between implementations.
- Improving documentation, examples, and the overall developer experience.

The long-term goal is for YINI to behave consistently across different languages and tools, so developers can choose their preferred environment without having to worry about different interpretations of the same configuration file.

And there's still more work to do before YINI 1.0.0.

## Try it yourself!

If you're curious about YINI, you don't need to install anything to get started.

You can explore the [YINI Playground](/playground/) directly in your browser, or take a look at the Getting Started guide.

The project is also available on GitHub, where you'll find the specification, parsers, tools, and more.

## I'd love to hear your thoughts

YINI is still a growing open-source project, and feedback from developers is valuable in shaping its future.

If you work with configuration files regularly, I'm curious:
- What do you like or dislike about the configuration formats you use today?
- What would make you consider trying a different configuration format?
- Is there something you'd like to see in YINI before it reaches 1.0.0?

And if you're interested in trying YINI, reporting a bug, suggesting an improvement, or contributing to one of its tools, you're very welcome!

Thanks for reading and for following the journey. 🙂

One step closer to YINI 1.0.0!

## Further reading

- [YINI Parsers](/tools/yini-parsers/) introduces the official TypeScript, Python, and Go implementations and links to their usage guides.
- [YINI CLI command reference](/tools/yini-cli/manual/) covers validation, parsing, conversion, and reading individual configuration values.
