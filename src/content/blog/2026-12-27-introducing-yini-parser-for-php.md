---
title: 'YINI Parser for PHP: The First Release Is Available'
description: 'Use YINI configuration files in PHP with the first parser release and try the runnable PHP demo applications.'
slug: 'introducing-yini-parser-for-php'
pubDate: '2026-12-27'
category: 'project-updates'
tags:
    - php
    - parsers
    - tooling
featured: false
draft: false
---

The first release of **YINI Parser for PHP** is available! You can now read
YINI configuration files from PHP applications using
`yini-lang/yini-parser-php` version `0.1.0`. 🎉🎄

If you're new to YINI, it's an INI-inspired configuration format with nested
sections, comments, lists, and inline objects. Section markers show the
structure, while indentation helps people read the file.

## Install the PHP parser

The parser requires 64-bit PHP 8.3 or newer and the `mbstring` extension.
Install it in your project with Composer:

```bash
composer require yini-lang/yini-parser-php
```

The package is available on [Packagist ↗](https://packagist.org/packages/yini-lang/yini-parser-php).
You can also browse the [parser source on GitHub ↗](https://github.com/YINI-lang/yini-parser-php).

Version `0.1.0` targets YINI Specification 1.0.0 RC 7. It's the first release,
so check that it meets your application's needs and pin the version you test.

## Try the PHP examples

The `yini-demo-apps` repository now includes two runnable PHP projects.

- The [basic PHP demo ↗](https://github.com/YINI-lang/yini-demo-apps/tree/main/php/basic)
  loads a YINI file and prints application and server settings.
- The [medium PHP demo ↗](https://github.com/YINI-lang/yini-demo-apps/tree/main/php/medium)
  reads nested sections and collections, then shows the result in both lenient
  and strict modes.

Each demo has its own instructions. From the chosen demo directory, run:

```bash
composer install
php main.php
```

The demos pin the parser to `0.1.0`. They require Composer, 64-bit PHP 8.3 or
newer, and `mbstring`. Composer also needs `openssl` for HTTPS downloads.

## Find the parser on the YINI homepage

The new [PHP parser page](/tools/yini-parser-php) has installation details and
a short usage example. You can also find PHP alongside the other implementations
on [Get YINI Tools](/use-yini/get-yini-tools).

The parser uses lenient mode by default. To enable strict mode, pass
`strict: true` to `load()` or `parse()`. Strict mode requires one top-level
section and an `/END` marker, among other rules.

Try the basic demo and change a setting to see what PHP reads back. If you
have a question or find a rough edge, we'd love to hear from you.
[Share your feedback on GitHub ↗](https://github.com/YINI-lang/yini-parser-php).

Merry Christmas! Santa brought a PHP parser this year. He was a little late,
but it's here. ;) 

🎅🎄⛄
