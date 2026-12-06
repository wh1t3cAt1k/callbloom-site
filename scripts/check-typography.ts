/**
 * Fails when a Russian or French privacy page breaks the typography rules in
 * README.md ("Changing the policy"), and lists each place with what to put
 * there. It reads only the text a page shows. Run it with
 * `node scripts/check-typography.ts`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** A way a page's text breaks a rule, and what to put there instead. */
type Rule = {
    readonly loose: RegExp;
    readonly fix: (found: string) => string;
};

/**
 * Each language's rules, by the folder of its pages. They're the rules the
 * app checks in its own translations (solution/translations-consistency.test.ts
 * in its repository), so keep them in step with it and with the README.
 */
const rulesByFolder: Readonly<Record<string, readonly Rule[]>> = {
    'privacy/ru': [
        {
            /** в, к, с, у or о, or во, ко or со, before a space a line can break at: 'в пятницу', 'во вторник'. A line break in the source is such a space too. */
            loose: /(?<!\p{L})(?:[вксуо]|[вкс]о)(?=[ \t\n\r\f])/giu,
            fix: (preposition) =>
                `a no-break space (U+00A0) after ${preposition}`,
        },
    ],
    'privacy/fr': [
        {
            loose: /(?<!\u202F)[?!;]/gu,
            fix: (mark) => `a narrow no-break space (U+202F) before ${mark}`,
        },
        {
            loose: /(?<!\u00A0):/gu,
            fix: () => 'a no-break space (U+00A0) before :',
        },
        {
            loose: /«(?!\u202F)/gu,
            fix: () => 'a narrow no-break space (U+202F) after «',
        },
        {
            loose: /(?<!\u202F)»/gu,
            fix: () => 'a narrow no-break space (U+202F) before »',
        },
    ],
};

/**
 * A page's source, part by part: markup it doesn't show (a comment, a script
 * or style with its content, or a tag with its attributes), a character
 * reference such as &amp;, or text.
 */
const parts =
    /(?<hidden><!--.*?-->|<(?<raw>script|style)\b.*?<\/\k<raw>\s*>|<[a-z!/?](?:[^"'>]|"[^"]*"|'[^']*')*>)|(?<reference>&(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);)|[^<&]+|[<&]/gisu;

/** The named references a page is likely to use. Any other reads as U+FFFD, which no rule looks at. */
const named: Readonly<Record<string, string>> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: '\u00A0',
};

/** The character a reference stands for: &#8239;, &#x202F;, or &nbsp;. */
const decode = (reference: string) => {
    const name = reference.slice(1, -1);

    return name.startsWith('#')
        ? String.fromCodePoint(Number(name.slice(1).replace(/^x/iu, '0x')))
        : (named[name] ?? '\uFFFD');
};

/** The text a page shows, where each of its characters is in the source, and the no-break spaces it writes as references. */
const visibleText = (html: string) => {
    let text = '';
    const offsets: number[] = [];
    const spaceReferences: { index: number; reference: string }[] = [];

    for (const { 0: part, index, groups } of html.matchAll(parts)) {
        const { hidden, reference } = groups ?? {};

        if (hidden !== undefined) {
            continue;
        }

        const shown = reference === undefined ? part : decode(part);

        if (reference !== undefined && /^[\u00A0\u202F]$/u.test(shown)) {
            spaceReferences.push({ index: text.length, reference });
        }

        for (let at = 0; at < shown.length; at++) {
            offsets.push(reference === undefined ? index + at : index);
        }

        text += shown;
    }

    return { text, offsets, spaceReferences };
};

/** Up to three words on each side of a problem, on one line: 'данные в резервной копии телефона'. */
const around = (text: string, start: number, end: number) => {
    const before = /(?:\S+\s+){0,3}\S*$/u.exec(
        text.slice(Math.max(0, start - 80), start),
    )?.[0];

    const after = /^\S*(?:\s+\S+){0,3}/u.exec(text.slice(end, end + 80))?.[0];

    return `${before}${text.slice(start, end)}${after}`
        .replace(/[ \t\n\r\f]+/gu, ' ')
        .trim();
};

/** Each problem in one page, as 'privacy/ru/index.html:34:27: “Действует с 6 декабря” needs a no-break space (U+00A0) after с'. */
const problemsIn = (root: string, path: string, rules: readonly Rule[]) => {
    const html = readFileSync(join(root, path), 'utf8');
    const { text, offsets, spaceReferences } = visibleText(html);

    const broken = rules.values().flatMap(({ loose, fix }) =>
        text.matchAll(loose).map(({ 0: found, index }) => ({
            index,
            length: found.length,
            fix: fix(found),
        })),
    );

    const referenced = spaceReferences.values().map(({ index, reference }) => ({
        index,
        length: 1,
        fix: `the character itself in place of ${reference}`,
    }));

    return [...broken, ...referenced]
        .sort((one, other) => one.index - other.index)
        .map(({ index, length, fix }) => {
            const offset = offsets[index];
            const line = html.slice(0, offset).split('\n').length;
            const column = offset - html.lastIndexOf('\n', offset - 1);
            const words = around(text, index, index + length);

            return `${path}:${line}:${column}: “${words}” needs ${fix}`;
        });
};

const root = join(import.meta.dirname, '..');

const problems = Object.entries(rulesByFolder)
    .values()
    .flatMap(([folder, rules]) =>
        readdirSync(join(root, folder), { recursive: true })
            .values()
            .filter((file) => file.endsWith('.html'))
            .flatMap((file) => problemsIn(root, join(folder, file), rules)),
    )
    .toArray();

if (problems.length > 0) {
    console.error(
        [
            'Places in the Russian and French privacy pages that break the typography rules in README.md (“Changing the policy”):',
            ...problems.map((problem) => `  ${problem}`),
            'Write each space as the character itself, not an entity, as the app’s translations do. On a Mac, Option-Space types a no-break space, and the Character Viewer (Control-Command-Space) finds “narrow no-break space”.',
        ].join('\n'),
    );

    process.exitCode = 1;
} else {
    console.log(
        'The Russian and French privacy pages keep the typography rules in README.md.',
    );
}
