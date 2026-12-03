# Callbloom site

Callbloom's public pages: a short landing page and the privacy policy that
Google Play asks for, in every language the app speaks. It's plain HTML and
CSS, with no build step and no trackers, published with GitHub Pages.

| Page                      | Address                                                    |
| ------------------------- | ---------------------------------------------------------- |
| Landing page              | https://wh1t3cAt1k.github.io/callbloom-site/               |
| Privacy policy, English   | https://wh1t3cAt1k.github.io/callbloom-site/privacy/       |
| Russian                   | https://wh1t3cAt1k.github.io/callbloom-site/privacy/ru/    |
| German                    | https://wh1t3cAt1k.github.io/callbloom-site/privacy/de/    |
| French                    | https://wh1t3cAt1k.github.io/callbloom-site/privacy/fr/    |
| Portuguese (Portugal)     | https://wh1t3cAt1k.github.io/callbloom-site/privacy/pt-pt/ |
| Portuguese (Brazil)       | https://wh1t3cAt1k.github.io/callbloom-site/privacy/pt-br/ |

The app's Settings opens the policy in the app's language, at these
addresses (`src/settings-screen/privacy-policy-link.ts` in the app's
repository). So the folder names must not change, and a new app language
needs its own folder here before the app ships it.

## Publishing

GitHub Pages serves the `main` branch from its root, so pushing to `main`
publishes. The contact address on every policy page is
support@callbloom.app, which forwards to the developer.

In Play Console, the English address goes in App content → Privacy policy,
and the Data safety form must match the policy.

## Changing the policy

Change the policy before an app version that reads, keeps or sends anything
new goes out, and change Play Console's Data safety form with it.

- Change all six pages, so every language says the same thing.
- Put the new date in each page's effective date line.
- Russian pages keep the app's typography: a no-break space after the
  one-letter prepositions (в, к, с, у, о) and after во, ко and со. French
  pages put a narrow no-break space before ? ! ; and inside « », and a
  no-break space before :.
