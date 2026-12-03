# Callbloom site

Callbloom's public pages: a short landing page and the privacy policy that
Google Play asks for, in every language the app speaks. It's plain HTML and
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

The app's Settings opens the policy in the app's language, at these
addresses (`src/settings-screen/privacy-policy-link.ts` in the app's
repository). So the folder names must not change, and a new app language
needs its own folder here before the app ships it.

## Publishing

GitHub Pages serves the `main` branch from its root at callbloom.app, as
the `CNAME` file says, so pushing to `main` publishes. Cloudflare's DNS
points callbloom.app and www at GitHub Pages without Cloudflare's proxy, so
GitHub issues and renews the HTTPS certificate. The old github.io addresses
redirect here.

The contact address on every policy page is support@callbloom.app, which
forwards to the developer.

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
