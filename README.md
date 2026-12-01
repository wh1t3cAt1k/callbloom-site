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

## Publishing it the first time

The pages say `CONTACT_EMAIL` wherever the contact address goes. Publish
only once the app's own address exists.

1. Put the address in every page, in place of the placeholder:

    ```sh
    grep -rl CONTACT_EMAIL index.html privacy | xargs sed -i '' 's/CONTACT_EMAIL/the-address@example.com/g'
    grep -r CONTACT_EMAIL index.html privacy
    ```

    The second command should print nothing.

2. Commit that change.
3. Create the public repository and push to it:

    ```sh
    gh repo create wh1t3cAt1k/callbloom-site --public --source . --push
    ```

4. Turn on GitHub Pages, serving the `main` branch from its root:

    ```sh
    gh api -X POST repos/wh1t3cAt1k/callbloom-site/pages -f 'source[branch]=main' -f 'source[path]=/'
    ```

    Or, on GitHub: Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

5. After a minute or two, open each address in the table above, and check
   that the contact link opens a new email to the right address.
6. In Play Console, paste the English address into App content → Privacy
   policy, and fill in the Data safety form to match the policy.

## Changing the policy

Change the policy before an app version that reads, keeps or sends anything
new goes out, and change Play Console's Data safety form with it.

- Change all six pages, so every language says the same thing.
- Put the new date in each page's effective date line.
- Russian pages keep the app's typography: a no-break space after the
  one-letter prepositions (в, к, с, у, о) and after во, ко and со. French
  pages put a narrow no-break space before ? ! ; and inside « », and a
  no-break space before :.
