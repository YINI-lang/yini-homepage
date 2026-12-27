import CONFIG from './conf'

export interface ToolCard {
    name: string
    audience: string
    targetYiniSpec?: string
    status: string
    description: string
    command: string | null
    noCommandMessage: string | null
    links: {
        label: string
        href: string
        external?: boolean
    }[]
}

export const toolCards: ToolCard[] = [
    {
        name: 'YINI CLI',
        audience: 'Terminal and CI',
        targetYiniSpec: '1.0.0 RC 7',
        status: 'Official',
        description:
            'Validate, inspect, and convert YINI files from your command line, local scripts, or CI workflow.',
        command: 'npx yini-cli --help',
        noCommandMessage: null,
        links: [
            { label: 'CLI docs', href: '/tools/yini-cli' },
            {
                label: 'npm',
                href: CONFIG.urls.external.useIt.npmYiniCli,
                external: true,
            },
            {
                label: 'GitHub',
                href: CONFIG.urls.external.gitHub.yiniCli,
                external: true,
            },
        ],
    },
    {
        name: 'Syntax highlighting',
        audience: 'Editors',
        targetYiniSpec: '1.0.0 RC 7',
        status: 'Released',
        description:
            'Highlight .yini files with the official VS Code extension. A manually installable Notepad++ language definition and a TextMate grammar for compatible editors are also available.',
        command: null,
        noCommandMessage:
            'In VS Code, install the extension, open a .yini file, and confirm that the language mode says YINI.',
        links: [
            {
                label: 'VS Code extension',
                href: CONFIG.urls.external.useIt.vsMarketplaceYiniSyntax,
                external: true,
            },
            {
                label: 'Syntax highlighting FAQ',
                href: '/refs/yini-faq#q---is-syntax-highlighting-available',
            },
            {
                label: 'Manual installation',
                href: `${CONFIG.urls.external.gitHub.yiniSyntax}#usage`,
                external: true,
            },
        ],
    },
    {
        name: 'TypeScript / JavaScript parser',
        audience: 'Node.js apps',
        targetYiniSpec: '1.0.0 RC 7',
        status: 'Primary parser',
        description:
            'Load YINI files as application data in TypeScript, JavaScript, and Node.js projects.',
        command: 'npm install yini-parser',
        noCommandMessage: null,
        links: [
            { label: 'Parser docs', href: '/tools/yini-parser-ts' },
            {
                label: 'npm',
                href: CONFIG.urls.external.useIt.npmYiniParser,
                external: true,
            },
            {
                label: 'GitHub',
                href: CONFIG.urls.external.gitHub.yiniParserTs,
                external: true,
            },
        ],
    },
    {
        name: 'Python parser',
        audience: 'Python apps',
        targetYiniSpec: '1.0.0 RC 7',
        status: 'Release candidate',
        description:
            'Parse YINI configuration files from Python and work with the result as native Python data.',
        command: 'pip install yini-parser',
        noCommandMessage: null,
        links: [
            { label: 'Parser docs', href: '/tools/yini-parser-python' },
            {
                label: 'PyPI',
                href: CONFIG.urls.external.useIt.pypiYiniParser,
                external: true,
            },
            {
                label: 'GitHub',
                href: CONFIG.urls.external.gitHub.yiniParserPython,
                external: true,
            },
        ],
    },
    {
        name: 'Go parser',
        audience: 'Go apps',
        targetYiniSpec: '1.0.0 RC 7',
        status: 'Beta',
        description:
            'Parse YINI configuration files in Go applications and work with the result as ordinary Go values. Current release: v1.0.0-beta.1.',
        command: 'go get github.com/YINI-lang/yini-parser-go@latest',
        noCommandMessage: null,
        links: [
            { label: 'Parser docs', href: '/tools/yini-parser-go' },
            {
                label: 'Go Packages',
                href: CONFIG.urls.external.useIt.goPackagesYiniParser,
                external: true,
            },
            {
                label: 'GitHub',
                href: CONFIG.urls.external.gitHub.yiniParserGo,
                external: true,
            },
        ],
    },
    {
        name: 'PHP parser',
        audience: 'PHP apps',
        targetYiniSpec: '1.0.0 RC 7',
        status: 'Initial release',
        description:
            'Parse YINI configuration files in PHP applications. Version 0.1.0 requires 64-bit PHP 8.3 or newer and mbstring.',
        command: 'composer require yini-lang/yini-parser-php',
        noCommandMessage: null,
        links: [
            { label: 'Parser docs', href: '/tools/yini-parser-php' },
            {
                label: 'Packagist',
                href: CONFIG.urls.external.useIt.packagistYiniParserPhp,
                external: true,
            },
            {
                label: 'GitHub',
                href: CONFIG.urls.external.gitHub.yiniParserPhp,
                external: true,
            },
        ],
    },
    {
        name: 'YINI Test Suite',
        audience: 'Parser authors',
        targetYiniSpec: '1.0.0 RC 7',
        status: 'Compatibility',
        description:
            'Check parser behavior against shared YINI test cases when building or maintaining an implementation.',
        command: 'python -m pip install yini-test-suite',
        noCommandMessage: null,
        links: [
            { label: 'Test suite docs', href: '/tools/yini-test-suite' },
            {
                label: 'PyPI',
                href: CONFIG.urls.external.useIt.pypiYiniTestSuite,
                external: true,
            },
            {
                label: 'GitHub',
                href: CONFIG.urls.external.gitHub.yiniTestSuite,
                external: true,
            },
        ],
    },
]
