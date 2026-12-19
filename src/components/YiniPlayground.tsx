import { useEffect, useRef, useState } from 'react'
import packageJson from '../../package.json'
import CONFIG from '../config/conf.ts'
import appExample from '../content/examples/playground/app.yini?raw'
import invalidExample from '../content/examples/playground/invalid.invalid.yini?raw'
import listsAndSectionsExample from '../content/examples/playground/lists-and-sections.yini?raw'
import numberFormatsExample from '../content/examples/playground/numbers-and-visual-separators.yini?raw'
import serviceExample from '../content/examples/playground/service.yini?raw'
import strictExample from '../content/examples/playground/strict.yini?raw'
import stringsExample from '../content/examples/playground/strings.yini?raw'
import YINI from '../YiniWrapper.ts'

const URL_ON_VALID_PARSE = '/playground-use-yini' // The destination page.

type OutputMode = 'json' | 'pojo'
type FailLevel = 'auto' | 'ignore-errors'
type IndentSize = 2 | 3 | 4 | 6 | 8
type ValidationStatus = 'pending' | 'valid' | 'invalid'

type ParseOptions = {
    src?: string
    outputMode?: OutputMode
    outputIndent?: IndentSize
    strictMode?: boolean
    includeOutputMeta?: boolean
    parserFailLevel?: FailLevel
    revealUseYiniCta?: boolean
}

type DiagnosticIssue = {
    line?: number
    column?: number
    typeKey?: string
    message?: string
    advice?: string
    hint?: string
}

type ParsedYiniResult = {
    result?: unknown
    meta?: {
        diagnostics?: {
            errors?: {
                errorCount?: number
                payload?: DiagnosticIssue[]
            }
        }
    }
}

type ExamplePreset = {
    id: string
    label: string
    code: string
    strict?: boolean
}

/*
 For conversion, the Playground should rather focus on only one thing: To help
 users try YINI quickly and understand it. Due to it is believed that too many
 presets add unnecessary choices can make the starting point less clear.

 Try keeping the Playground to 5–7 presets max.
 */
const EXAMPLE_PRESETS: ExamplePreset[] = [
    {
        id: 'app',
        label: 'App config',
        code: appExample,
    },
    {
        id: 'service',
        label: 'Nested service config',
        code: serviceExample,
    },
    {
        id: 'lists',
        label: 'Lists (arrays)',
        code: listsAndSectionsExample,
    },
    {
        id: 'strings',
        label: 'String formats',
        code: stringsExample,
    },
    {
        id: 'numbers',
        label: 'Number formats & visual grouping',
        code: numberFormatsExample,
    },
    {
        id: 'strict',
        label: 'Strict config',
        strict: true,
        code: strictExample,
    },
    {
        id: 'invalid',
        label: 'Invalid value (fix it)',
        code: invalidExample,
    },
]

const DEFAULT_SNIPPET = EXAMPLE_PRESETS[0].code

const LEGACY_LS_CODE_KEY = 'yini:playground:code'
const LS_INDENT_KEY = 'yini:playground:indent-size'
const YINI_PARSER_VERSION = packageJson.dependencies['yini-parser']
const AUTO_PARSE_DELAY_MS = 250

function isIndentSize(value: unknown): value is IndentSize {
    return (
        value === 2 || value === 3 || value === 4 || value === 6 || value === 8
    )
}

function getExampleIdForCode(code: string): string {
    return (
        EXAMPLE_PRESETS.find((example) => example.code === code)?.id ?? 'custom'
    )
}

function toPrettyPojo(value: unknown, indentStep: IndentSize = 2): string {
    const seen = new WeakSet<object>()

    const render = (val: unknown, indent = 0): string => {
        const pad = ' '.repeat(indent)
        const padInner = ' '.repeat(indent + indentStep)

        if (val === null) return 'null'
        if (val === undefined) return 'undefined'

        const t = typeof val

        if (t === 'string') {
            return JSON.stringify(val)
        }

        if (t === 'number' || t === 'boolean') {
            return String(val)
        }

        if (Array.isArray(val)) {
            if (val.length === 0) return '[]'

            const items = val.map(
                (item) => `${padInner}${render(item, indent + indentStep)}`,
            )
            return `[\n${items.join(',\n')}\n${pad}]`
        }

        if (t === 'object') {
            const obj = val as Record<string, unknown>

            if (seen.has(obj)) return '[Circular]'
            seen.add(obj)

            const keys = Object.keys(obj)
            if (keys.length === 0) return '{}'

            const props = keys.map((key) => {
                const safeKey = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key)
                    ? key
                    : JSON.stringify(key)

                return `${padInner}${safeKey}: ${render(obj[key], indent + indentStep)}`
            })

            return `{\n${props.join(',\n')}\n${pad}}`
        }

        return String(val)
    }

    return render(value)
}

function buildOutput(
    mode: OutputMode,
    parsedData: unknown,
    meta: unknown,
    includeMeta: boolean,
    indentSize: IndentSize,
): string {
    const main =
        mode === 'pojo'
            ? toPrettyPojo(parsedData, indentSize)
            : JSON.stringify(parsedData, null, indentSize)

    if (!includeMeta) {
        return main
    }

    const metaBlock =
        mode === 'pojo'
            ? toPrettyPojo(meta, indentSize)
            : JSON.stringify(meta, null, indentSize)

    return `${main}\n\n/* Metadata */\n${metaBlock}`
}

function formatDiagnosticLocation(issue: DiagnosticIssue): string {
    if (!issue.line) {
        return ''
    }

    if (!issue.column) {
        return `line ${issue.line}`
    }

    return `line ${issue.line}, column ${issue.column}`
}

function formatSourceExcerpt(
    source: string,
    lineNumber?: number,
    columnNumber?: number,
): string {
    if (!lineNumber || lineNumber < 1) {
        return ''
    }

    const sourceLine = source.split(/\r\n|\r|\n/)[lineNumber - 1]
    if (sourceLine === undefined) {
        return ''
    }

    const linePrefix = `${lineNumber} | `
    const caretColumn = Math.max((columnNumber ?? 1) - 1, 0)
    const caretPrefix = `${' '.repeat(String(lineNumber).length)} | `

    return `${linePrefix}${sourceLine}\n${caretPrefix}${' '.repeat(caretColumn)}^`
}

function formatDiagnostics(
    source: string,
    issues: DiagnosticIssue[],
    fallbackMessage: string,
): string {
    if (issues.length === 0) {
        return fallbackMessage
    }

    const header =
        issues.length === 1
            ? 'YINI parse failed with 1 error.'
            : `YINI parse failed with ${issues.length} errors.`

    const details = issues.map((issue, index) => {
        const location = formatDiagnosticLocation(issue)
        const title = issue.message ?? fallbackMessage
        const excerpt = formatSourceExcerpt(source, issue.line, issue.column)
        const lines = [
            `${index + 1}. ${title}${location ? ` (${location})` : ''}`,
        ]

        if (issue.advice) {
            lines.push(issue.advice)
        }

        if (issue.hint) {
            lines.push(`Hint: ${issue.hint}`)
        }

        if (excerpt) {
            lines.push('', excerpt)
        }

        return lines.join('\n')
    })

    return `${header}\n\n${details.join('\n\n')}`
}

export default function YiniPlayground() {
    const autoParseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const inputRef = useRef<HTMLTextAreaElement>(null)
    const [code, setCode] = useState<string>(DEFAULT_SNIPPET)
    const [mode, setMode] = useState<OutputMode>('json')
    const [strict, setStrict] = useState(false)
    const [autoParse, setAutoParse] = useState(true)
    const [includeMeta, setIncludeMeta] = useState(false)
    const [failLevel, setFailLevel] = useState<FailLevel>('auto')
    const [indentSize, setIndentSize] = useState<IndentSize>(2)
    const [selectedExampleId, setSelectedExampleId] = useState<string>(
        EXAMPLE_PRESETS[0].id,
    )

    const [output, setOutput] = useState<string>('')
    const [error, setError] = useState<string>('')
    const [status, setStatus] = useState<ValidationStatus>('pending')
    const [canShowUseYiniCta, setCanShowUseYiniCta] = useState(false)
    const [ready, setReady] = useState(false)

    function parseNow({
        src = code,
        outputMode = mode,
        outputIndent = indentSize,
        strictMode = strict,
        includeOutputMeta = includeMeta,
        parserFailLevel = failLevel,
        revealUseYiniCta = true,
    }: ParseOptions = {}) {
        setError('')

        try {
            // The editor needs diagnostics even when the output hides metadata.
            const opts = {
                strictMode,
                failLevel: parserFailLevel,
                includeMetadata: true,
                includeDiagnostics: true,
                throwOnError: false,
            }

            const parsed = YINI.parse(src, opts) as ParsedYiniResult
            const parsedData = parsed?.result ?? parsed
            const meta = parsed?.meta ?? {}
            const errorCount = meta?.diagnostics?.errors?.errorCount ?? 0

            const formattedOutput = buildOutput(
                outputMode,
                parsedData,
                meta,
                includeOutputMeta,
                outputIndent,
            )
            setOutput(formattedOutput)

            if (errorCount > 0) {
                setStatus('invalid')
                setCanShowUseYiniCta(false)
                const errors = meta?.diagnostics?.errors?.payload ?? []
                if (parserFailLevel !== 'ignore-errors') {
                    setError(
                        formatDiagnostics(
                            src,
                            errors,
                            'YINI contains validation errors.',
                        ),
                    )
                }
            } else {
                setStatus('valid')
                setCanShowUseYiniCta(revealUseYiniCta)
                return Boolean(formattedOutput)
            }
        } catch (e: unknown) {
            const issue =
                e instanceof Error
                    ? { message: e.message }
                    : { message: String(e) }

            setOutput('')
            setError(formatDiagnostics(src, [issue], issue.message))
            setStatus('invalid')
            setCanShowUseYiniCta(false)
        }

        return false
    }

    function clearScheduledAutoParse() {
        if (!autoParseTimerRef.current) {
            return
        }

        clearTimeout(autoParseTimerRef.current)
        autoParseTimerRef.current = null
    }

    useEffect(() => {
        let nextIndent = indentSize
        try {
            localStorage.removeItem(LEGACY_LS_CODE_KEY)
            const savedIndent = Number(localStorage.getItem(LS_INDENT_KEY))
            if (isIndentSize(savedIndent)) {
                nextIndent = savedIndent
            }
        } catch {
            // Saved preferences are optional.
        }

        const startupOptions = {
            outputIndent: nextIndent,
            revealUseYiniCta: false,
        }
        // Check startup with a known example. Shared code can have errors
        // and should still open in the editor so the user can fix it.
        if (!parseNow({ src: DEFAULT_SNIPPET, ...startupOptions })) {
            return
        }

        const sharedCode =
            typeof URLSearchParams === 'function'
                ? new URLSearchParams(location.search).get('code')
                : null
        if (sharedCode && sharedCode !== DEFAULT_SNIPPET) {
            setCode(sharedCode)
            setSelectedExampleId(getExampleIdForCode(sharedCode))
            parseNow({ src: sharedCode, ...startupOptions })
        }
        setIndentSize(nextIndent)
        setReady(true)
    }, [])

    useEffect(() => {
        if (!ready) return

        // Keep the page's fallback visible until React has rendered the editor.
        const fallback = document.getElementById('playground-fallback')
        if (fallback) fallback.hidden = true

        const animationFrame = requestAnimationFrame(() => {
            inputRef.current?.focus()
        })

        return () => cancelAnimationFrame(animationFrame)
    }, [ready])

    useEffect(() => {
        // Wait until startup reads the saved indentation before writing it.
        if (!ready) return

        try {
            localStorage.setItem(LS_INDENT_KEY, String(indentSize))
        } catch {
            //
        }
    }, [indentSize, ready])

    useEffect(() => {
        return () => clearScheduledAutoParse()
    }, [])

    useEffect(() => {
        if (!ready) return

        function onKey(e: KeyboardEvent) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault()
                clearScheduledAutoParse()
                parseNow()
                inputRef.current?.focus()
            }
        }

        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [code, strict, includeMeta, failLevel, indentSize, mode, ready])

    function markPending() {
        setStatus('pending')
        setCanShowUseYiniCta(false)
    }

    function parseAfterUserChange(options: ParseOptions = {}) {
        clearScheduledAutoParse()

        if (autoParse) {
            parseNow(options)
            return
        }

        markPending()
    }

    function scheduleParseAfterInput(options: ParseOptions = {}) {
        clearScheduledAutoParse()

        if (!autoParse) {
            markPending()
            return
        }

        markPending()
        // Give the user a moment to finish typing before parsing again.
        autoParseTimerRef.current = setTimeout(() => {
            autoParseTimerRef.current = null
            parseNow(options)
        }, AUTO_PARSE_DELAY_MS)
    }

    function handleCodeChange(nextCode: string) {
        setCode(nextCode)
        setSelectedExampleId(getExampleIdForCode(nextCode))
        scheduleParseAfterInput({ src: nextCode })
    }

    function handleExampleChange(exampleId: string) {
        const example = EXAMPLE_PRESETS.find((item) => item.id === exampleId)
        if (!example) return

        const nextStrict = example.strict ?? false

        setCode(example.code)
        setStrict(nextStrict)
        setSelectedExampleId(example.id)
        parseAfterUserChange({
            src: example.code,
            strictMode: nextStrict,
        })
    }

    const copy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text)
        } catch {}
    }

    const yiniParserVersion = YINI_PARSER_VERSION.replace(/^\^/, '') // Remove "^" if it appears at the beginning.

    if (!ready) return null

    return (
        <div className="container-wide section-pad">
            <div className="mx-auto max-w-6xl">
                <h1 className="text-3xl font-semibold md:text-4xl">
                    YINI Playground
                </h1>

                <div className="mt-2 text-slate-600 dark:text-slate-300">
                    <p>
                        Load a ready-made YINI example, or write or paste your
                        own configuration in the <strong>Input</strong> editor.
                        The output updates as you edit. You can toggle{' '}
                        <strong>strict mode</strong> and view the result as{' '}
                        <strong>JSON</strong> or <strong>POJO</strong> (a plain
                        JavaScript object).
                    </p>
                    <p className="mt-1 text-left text-sm">
                        {/* TODO: FetchYINI_SPEC_VERSION from "yini-parser" package when it supports it. */}
                        {' • '}Powered by the official <code>yini-parser</code>{' '}
                        with support for{' '}
                        <a href="/refs/specification">YINI 1.0.0-RC.7</a>
                        <br />
                        {' • '}Quick syntax reference:{' '}
                        <a href="/refs/yini-cheat-sheet">YINI Cheat Sheet</a>
                    </p>
                </div>

                <hr className="mt-6 mb-3" />

                <div className="mt-2 mb-8 grid gap-3 sm:flex sm:flex-wrap sm:items-center">
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                        <label className="inline-flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={strict}
                                onChange={(e) => {
                                    const nextStrict = e.target.checked
                                    setStrict(nextStrict)
                                    parseAfterUserChange({
                                        strictMode: nextStrict,
                                    })
                                }}
                            />
                            <span>Strict mode</span>
                        </label>

                        <span className="font-medium">Output:</span>

                        <label className="inline-flex items-center gap-1">
                            <input
                                type="radio"
                                name="out"
                                value="json"
                                checked={mode === 'json'}
                                onChange={() => {
                                    setMode('json')
                                    parseAfterUserChange({
                                        outputMode: 'json',
                                    })
                                }}
                            />
                            <span>JSON</span>
                        </label>

                        <div className="flex items-center gap-3">
                            <label className="inline-flex items-center gap-1">
                                <input
                                    type="radio"
                                    name="out"
                                    value="pojo"
                                    checked={mode === 'pojo'}
                                    onChange={() => {
                                        setMode('pojo')
                                        parseAfterUserChange({
                                            outputMode: 'pojo',
                                        })
                                    }}
                                />
                                <span>POJO</span>
                            </label>

                            <label className="inline-flex items-center gap-2">
                                <span className="font-medium">Indent:</span>
                                <select
                                    className="rounded border border-slate-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                    value={indentSize}
                                    onChange={(e) => {
                                        const nextIndent = Number(
                                            e.target.value,
                                        ) as IndentSize
                                        setIndentSize(nextIndent)
                                        parseAfterUserChange({
                                            outputIndent: nextIndent,
                                        })
                                    }}>
                                    <option value={2}>2 spaces</option>
                                    <option value={3}>3 spaces</option>
                                    <option value={4}>4 spaces</option>
                                    <option value={6}>6 spaces</option>
                                    <option value={8}>8 spaces</option>
                                </select>
                            </label>
                        </div>
                    </div>

                    <label className="inline-flex items-center gap-2">
                        <span className="font-medium">Load YINI example:</span>
                        <select
                            className="rounded border border-slate-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                            value={selectedExampleId}
                            onChange={(e) =>
                                handleExampleChange(e.target.value)
                            }>
                            {selectedExampleId === 'custom' && (
                                <option value="custom">Custom</option>
                            )}
                            {EXAMPLE_PRESETS.map((example) => (
                                <option key={example.id} value={example.id}>
                                    {example.label}
                                </option>
                            ))}
                        </select>
                    </label>

                    <a
                        href="/learn-yini/examples/"
                        className="ms-auto text-sm"
                        title="Browse more YINI examples.">
                        More examples
                    </a>
                </div>

                <div className="my-4 flex flex-wrap items-center gap-4 py-4">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                            clearScheduledAutoParse()
                            parseNow()
                            inputRef.current?.focus()
                        }}
                        title="Parse YINI configuration code (Ctrl/Cmd+Enter)">
                        &nbsp;&nbsp;&nbsp;Parse&nbsp;&nbsp;&nbsp;
                    </button>

                    <div
                        className={
                            status === 'valid'
                                ? 'font-medium text-green-700'
                                : status === 'invalid'
                                  ? 'font-medium text-red-700'
                                  : 'font-medium text-slate-600 dark:text-slate-300'
                        }>
                        {status === 'valid'
                            ? 'Valid YINI'
                            : status === 'invalid'
                              ? 'Invalid YINI'
                              : 'Ready to parse'}
                    </div>

                    {status === 'valid' && canShowUseYiniCta && (
                        <a
                            href={URL_ON_VALID_PARSE}
                            className="btn btn-primary px-2 py-1 text-xs">
                            Use YINI in your project -&gt;
                        </a>
                    )}
                </div>

                <details className="ms-auto mt-3 w-fit text-sm text-slate-600 dark:text-slate-300">
                    <summary className="cursor-pointer font-medium">
                        Advanced
                    </summary>

                    <div className="mt-3 flex flex-wrap justify-end gap-4">
                        <label className="inline-flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={autoParse}
                                onChange={(e) => {
                                    const nextAutoParse = e.target.checked
                                    clearScheduledAutoParse()
                                    setAutoParse(nextAutoParse)
                                    if (nextAutoParse) {
                                        parseNow()
                                    }
                                }}
                            />
                            <span>Auto parse</span>
                        </label>

                        <label className="inline-flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={includeMeta}
                                onChange={(e) => {
                                    const nextIncludeMeta = e.target.checked
                                    setIncludeMeta(nextIncludeMeta)
                                    parseAfterUserChange({
                                        includeOutputMeta: nextIncludeMeta,
                                    })
                                }}
                            />
                            <span>Include metadata</span>
                        </label>

                        <label className="inline-flex items-center gap-2">
                            <span className="font-medium">Fail level:</span>
                            <select
                                className="rounded border border-slate-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                value={failLevel}
                                onChange={(e) => {
                                    const nextFailLevel = e.target
                                        .value as FailLevel
                                    setFailLevel(nextFailLevel)
                                    parseAfterUserChange({
                                        parserFailLevel: nextFailLevel,
                                    })
                                }}>
                                <option value="auto">auto</option>
                                <option value="ignore-errors">
                                    ignore-errors
                                </option>
                            </select>
                        </label>
                    </div>
                </details>

                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 md:grid-cols-2">
                    <div className="flex flex-col">
                        <div className="mb-2 flex items-center justify-between">
                            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                Input (.yini):
                            </label>

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    className="btn btn-outline px-2 py-1 text-xs"
                                    onClick={() => copy(code)}>
                                    Copy
                                </button>
                            </div>
                        </div>

                        <textarea
                            ref={inputRef}
                            value={code}
                            onChange={(e) => handleCodeChange(e.target.value)}
                            spellCheck={false}
                            wrap="off"
                            className="min-h-[320px] resize-y overflow-x-auto rounded-lg border border-slate-300 bg-white p-3 font-mono text-[13px] leading-6 whitespace-pre text-slate-950 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                            aria-label="YINI input"
                        />
                    </div>

                    <div className="flex flex-col">
                        <div className="mb-2 flex items-center justify-between">
                            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                Output ({mode.toUpperCase()}):
                            </label>

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    className="btn btn-outline px-2 py-1 text-xs"
                                    onClick={() => copy(output)}
                                    disabled={!output}>
                                    Copy
                                </button>
                            </div>
                        </div>

                        {error ? (
                            <pre className="min-h-[320px] overflow-auto rounded-lg bg-red-50 p-3 text-red-700">
                                {error}
                            </pre>
                        ) : (
                            <pre className="mt-0 min-h-[320px] overflow-auto rounded-lg bg-slate-950 p-3 text-slate-100">
                                {output || '// Parsed output will appear here'}
                            </pre>
                        )}

                        <div className="mt-0 text-right text-xs text-slate-500 dark:text-slate-400">
                            <span
                                title={`yini-parser-typescript: ${YINI_PARSER_VERSION}`}>
                                yini-parser (TypeScript): v{yiniParserVersion} (
                                <a
                                    href={
                                        CONFIG.urls.external.gitHub.yiniParserTs
                                    }
                                    target="_blank"
                                    rel="noreferrer noopener nofollow">
                                    repo ↗
                                </a>
                                )
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
