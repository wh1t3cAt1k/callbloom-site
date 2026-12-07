# Callbloom site

Callbloom's public pages: a short landing page and the privacy policy that
Google Play and the App Store ask for, in every language the app speaks. It's plain HTML and
CSS, with no build step and no trackers, published with GitHub Pages.

| Page                    | Address                              |
| ----------------------- | ------------------------------------ |
| Landing page            | https://callbloom.app/               |
| Privacy policy, English | https://callbloom.app/privacy/       |
| Russian                 | https://callbloom.app/privacy/ru/    |
| German                  | https://callbloom.app/privacy/de/    |
| French                  | https://callbloom.app/privacy/fr/    |
| Portuguese (Portugal)   | https://callbloom.app/privacy/pt-pt/ |
| Portuguese (Brazil)     | https://callbloom.app/privacy/pt-br/ |

The app's Settings has a Privacy policy link that opens the page in the
app's language (`src/settings-screen/privacy-policy-link.ts` in
wh1t3cAt1k/callbloom). Every installed copy of the app has these
addresses built in, so:

- **Don't rename or move a language's folder.** If `privacy/pt-br/` became
  `privacy/br/`, Privacy policy in the Brazilian Portuguese app would open
  a missing page, and stay broken on phones that haven't updated.
- **Publish a new language's folder first.** Add and publish its page here
  before an app version in that language ships, or its link opens a
  missing page.

## Publishing

GitHub Pages serves the `main` branch from its root at callbloom.app, as
the `CNAME` file says, so pushing to `main` publishes. Cloudflare's DNS
points callbloom.app and www at GitHub Pages without Cloudflare's proxy, so
GitHub issues and renews the HTTPS certificate. The old github.io addresses
redirect here.

The contact address on the landing page and every policy page is
support@callbloom.app, which forwards to the developer. The landing page
is the App Store's support URL, which must give an easy way to get in
touch ([App Review Guidelines 1.5](https://developer.apple.com/app-store/review/guidelines/#developer-information)).

The English address goes in Play Console's App content → Privacy policy,
and in App Store Connect's App Privacy → Privacy Policy URL.

## What the policy promises, and the code behind it

The app's [`docs/releasing.md`](https://github.com/wh1t3cAt1k/callbloom/blob/main/docs/releasing.md)
lists each promise the policy makes on each phone, the code or setting
that keeps it true, the build choices the policy assumes, and the App
Store's App Privacy answers, so that a change to the app and the promises
it touches are reviewed together. When a change here alters a promise,
change that list too, in a pull request there.

## Changing the policy

Change the policy before an app version that reads, keeps or sends anything
new goes out, on either phone, and change Play Console's Data safety form
and App Store Connect's App Privacy answers with it.

- Change all six pages, so every language says the same thing.
- Put the new date in each page's effective date line.
- Russian pages keep the app's typography: a no-break space after the
  one-letter prepositions (в, к, с, у, о) and after во, ко, and со. French
  pages put a narrow no-break space before ? ! ; and inside « », and a
  no-break space before :. These are the rules the app's
  `solution/translations-consistency.test.ts` checks. Write the characters
  themselves (U+00A0 and U+202F), as the app's translations do, not
  entities. A check enforces these rules: `node scripts/check-typography.ts`
  lists anything to fix.
- Leave the phone's backup to Google and Apple (owner, 2026-12-06): they
  make it, under the person's own account and their own policies, and the
  developer never receives it. Mention it only where a promise would
  otherwise be untrue, and don't explain where it goes, how it's protected,
  or how to remove it.
