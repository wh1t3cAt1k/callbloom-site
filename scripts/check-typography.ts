/**
 * Fails when a Russian or French privacy page breaks the typography rules in
 * README.md ("Changing the policy"), and lists each place with what to put
 * there. It reads only the text a page shows. Run it with
 * `node scripts/check-typography.ts`.
 */
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** A language's rule: what finds each place that breaks it, and what that place needs. */
type Rule = {
    readonly loose: RegExp;
    readonly needs: (found: string) => string;
};

/**
 * Each language's rule, by the folder of its pages. The regular expressions
 * are the app's own, from solution/translations-consistency.test.ts in its
 * repository, so keep them in step with it and with the README.
 */
const rulesByFolder: Readonly<Record<string, Rule>> = {
    'privacy/ru': {
        /** в, к, с, у or о, or во, ко or со, then a plain space: 'в пятницу', 'во вторник', 'в {time}'. */
        loose: /(?<!\p{L})(?:[вксуо]|[вкс]о) /giu,
        needs: (found) => `a no-break space (U+00A0) after ${found.trim()}`,
    },
    'privacy/fr': {
        /** A mark without its no-break space: 'Appeler ?', 'Heure de l’app : …', '« Plus »'. */
        loose: /(?<!\u202F)[?!;]|(?<!\u00A0):|«(?!\u202F)|(?<!\u202F)»/gu,
        needs: (mark) => {
            const space =
                mark === ':'
                    ? 'a no-break space (U+00A0)'
                    : 'a narrow no-break space (U+202F)';

            return `${space} ${mark === '«' ? 'after' : 'before'} ${mark}`;
        },
    },
};

/**
 * A page's source, part by part: markup it doesn't show (a comment, a script
 * or style with its content, a doctype, or a tag with its attributes), a
 * character reference such as &amp;, a run of spaces and line breaks, or
 * other text.
 */
const parts =
    /(?<hidden><!--.*?-->|<(?<raw>script|style)\b.*?<\/\k<raw>\s*>|<[!?][^>]*>|<\/?(?<tag>[a-z][a-z\d]*)(?:[^"'>]|"[^"]*"|'[^']*')*>)|(?<reference>&(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);?)|(?<space>[ \t\n\r\f]+)|[^<& \t\n\r\f]+|[<&]/gisu;

/** Tags that text runs on across, as in <strong>в</strong> пятницу. Any other tag, such as <p>, <li> or <br>, starts a new line or block. */
const inline = new Set([
    'a',
    'abbr',
    'b',
    'cite',
    'code',
    'em',
    'i',
    'kbd',
    'mark',
    'q',
    's',
    'small',
    'span',
    'strong',
    'sub',
    'sup',
    'time',
    'u',
]);

/** The named references a page is likely to use. Any other reads as U+FFFD, which no rule looks at. */
const named: Readonly<Record<string, string>> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: '\u00A0',
    NonBreakingSpace: '\u00A0',
};

/** The character a reference stands for: &#8239;, &#x202F;, &nbsp;, or &nbsp without its semicolon. A number past Unicode reads as U+FFFD, as in a browser. */
const decode = (reference: string) => {
    const name = reference.slice(1).replace(/;$/u, '');

    if (!name.startsWith('#')) {
        return named[name] ?? '\uFFFD';
    }

    const code = Number(name.slice(1).replace(/^x/iu, '0x'));

    return code <= 0x10ffff ? String.fromCodePoint(code) : '\uFFFD';
};

/** What a part of a page's source shows: nothing for markup, but a space for a tag that starts a new line or block; a space for a run of spaces; a reference's character; or the text itself. */
const shownBy = (
    part: string,
    { hidden, tag, space, reference }: Record<string, string | undefined>,
) => {
    if (hidden !== undefined) {
        return tag === undefined || inline.has(tag.toLowerCase()) ? '' : ' ';
    }

    if (space !== undefined) {
        return ' ';
    }

    return reference === undefined ? part : decode(reference);
};

/** The text a page shows, where each of its characters is in the source, and the no-break spaces it writes as references. */
const visibleText = (html: string) => {
    let text = '';
    const offsets: number[] = [];
    const spaceReferences: { index: number; reference: string }[] = [];

    for (const { 0: part, index, groups = {} } of html.matchAll(parts)) {
        const { reference } = groups;
        const shown = shownBy(part, groups);

        /** Like a browser, it shows one space where several come together. */
        if (shown === ' ' && (text === '' || text.endsWith(' '))) {
            continue;
        }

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

/** Up to three words on each side of a problem: 'данные в резервной копии телефона'. */
const around = (text: string, start: number, end: number) => {
    const before = /(?:\S+\s+){0,3}\S*$/u.exec(
        text.slice(Math.max(0, start - 80), start),
    )?.[0];

    const after = /^(?:\s*\S+){0,3}/u.exec(text.slice(end, end + 80))?.[0];

    return `${before}${text.slice(start, end)}${after}`;
};

const root = join(import.meta.dirname, '..');

/** Each problem in one page, as 'privacy/ru/index.html:34:27: “Действует с 6 декабря” needs a no-break space (U+00A0) after с'. */
const problemsIn = (path: string, { loose, needs }: Rule) => {
    const html = readFileSync(join(root, path), 'utf8');
    const { text, offsets, spaceReferences } = visibleText(html);

    const broken = text.matchAll(loose).map(({ 0: found, index }) => ({
        index,
        length: found.length,
        fix: needs(found),
    }));

    const referenced = spaceReferences.values().map(({ index, reference }) => ({
        index,
        length: 1,
        fix: `the character itself in place of ${reference}`,
    }));

    return [...broken, ...referenced]
        .sort((one, other) => one.index - other.index)
        .values()
        .map(({ index, length, fix }) => {
            const offset = offsets[index];
            const line = html.slice(0, offset).split('\n').length;
            const column = offset - html.lastIndexOf('\n', offset - 1);
            const words = around(text, index, index + length);

            return `${path}:${line}:${column}: “${words}” needs ${fix}`;
        });
};

const problems = Object.entries(rulesByFolder)
    .values()
    .flatMap(([folder, rule]) =>
        globSync(`${folder}/**/*.html`, { cwd: root })
            .values()
            .flatMap((path) => problemsIn(path, rule)),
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
