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
and the Data safety form must match the policy. App Store Connect needs the
same address and its own answers: see "App Store: the App Privacy answers"
below.

## Changing the policy

Change the policy before an app version that reads, keeps or sends anything
new goes out, on either phone, and change Play Console's Data safety form
and App Store Connect's App Privacy answers with it.

- Change all six pages, so every language says the same thing.
- Put the new date in each page's effective date line.
- Russian pages keep the app's typography: a no-break space after the
  one-letter prepositions (в, к, с, у, о) and after во, ко and со. French
  pages put a narrow no-break space before ? ! ; and inside « », and a
  no-break space before :. Write the characters themselves (U+00A0 and
  U+202F), as the app's translations do, not entities.
- Say no more about the phone's backup than the policy does now: that what
  you put into Callbloom stays on your phone and in its own backup, and that
  the backup may hold a copy of what you erased until its next backup.
  Google and Apple make the backup, under the person's own account and their
  own policies, and the developer never receives it (owner, 2026-12-06).

## Before the first iPhone release

The policy already covers Callbloom for iPhone, from the App Store. Its
iPhone sentences describe the App Store build. Before that build goes out,
check it against each one below and keep the build choices that follow. If
the build turns out different, change the policy first, in all six pages.

What the policy says about the iPhone, and where that comes from in the
app's code:

- **Picking a contact** uses the iPhone's own picker, through expo-contacts'
  `presentContactPickerAsync` (`src/contacts/create-contact-picker.ios.ts`).
  It needs no permission. It hands over the whole card of the contact you
  pick, except its notes, and the app uses only the name, numbers and photo.
- **Contact photos:** the app keeps each person's contact photo cut square
  and shrunk to a 256-pixel JPEG, as text inside its saved data
  (`src/contacts/shrunk-photo.ts`). So erasing that person, or everything,
  deletes it with the rest, and Home shows it from there, with React
  Native's own `Image`, which writes no copy of its own. On the way,
  expo-contacts writes the contact's photo into the app's cache
  (`Library/Caches/Contacts`): full size and small when you pick someone,
  small when the app reads a contact again. The shrinking writes its result
  into `Library/Caches/ImageManipulator`, on Android too. The app deletes
  each of these files as soon as it's done with them
  (`take-cached-photo.ts`, `delete-cached-file.ts`), and erasing, one person
  or everything, deletes both folders (`delete-cached-photos.ts`), which
  also clears what earlier versions left there.
- **Keeping numbers and photos up to date** asks for Contacts access and
  reads only the added people's contacts, by their identifiers
  (`create-contact-reader.ios.ts`). If you share only some contacts (iOS 18
  and later), the others read as gone, and their numbers and photos stay as
  they are.
- **Messengers** are found with `canOpenURL`, which iOS answers only for the
  schemes in app.json's `ios.infoPlist.LSApplicationQueriesSchemes`
  (`create-messenger-launcher.ios.ts`).
- **Saved data** is expo-sqlite's `saved-data.db`, in `Documents/SQLite`
  inside the app's own container. iCloud Backup and computer backups include
  it. Deleting the app removes it; offloading the app keeps it.
- **The update check** sends `Expo-Platform: ios`, the `EAS-Client-ID`, and
  after a failed start `Expo-Fatal-Error`, as on Android. The ID is kept in
  the app's UserDefaults, so a restored backup brings it back and deleting
  the app resets it.
- **Premium** comes from the App Store through StoreKit, with the same
  expo-iap calls as on Android, from one file for both phones
  (`src/purchases/create-purchases.ts`): the price, the purchases you own,
  buying, restoring, and `finishTransaction` once a purchase arrives. The
  App Store never says whether a purchase was finished, so on the iPhone the
  app finishes Premium again at each check; that still goes only to the
  store.
- **Reminders** are local notifications that the iPhone schedules itself.
- **Crash reports and usage numbers** reach App Store Connect from Apple,
  only from people who turned on Share With App Developers.
- **The app's own texts:** the Erase everything sheet says "A copy in your
  phone's backup is replaced at its next backup.", which is true on both
  phones.
- **iPad:** app.json sets `ios.supportsTablet` to `false`, but an iPad still
  installs an iPhone-only app from the App Store and runs it in an
  iPhone-sized window. So the policy says that what it says about the iPhone
  applies to an iPad too, and names iPadOS 18 next to iOS 18.

Build choices the policy assumes:

1. **Premium on the phone only.** Since 6 December 2026, one
   `src/purchases/create-purchases.ts` serves both phones, and it stays that
   way: no `verifyPurchase` or `verifyPurchaseWithProvider` (IAPKit would
   send the purchase to kit.openiap.dev), no `appAccountToken`, and
   expo-iap's Onside module stays off.
2. **Over-the-air updates stay** in the store builds on both phones (owner,
   2026-12-05), so the update-check paragraph and the App Privacy answers
   below stand. If that ever changes, the paragraph comes out of every page
   and the answer becomes "No data collected".
3. **No push notifications:** expo-notifications' `enableRemoteNotifications`
   is `false` in app.json since 5 December 2026, so the build has no push
   entitlement. The app never asks for a push token either way.
4. **The saved data stays private and stays in backups:** no
   `UIFileSharingEnabled` or `LSSupportsOpeningDocumentsInPlace`, which would
   show it in the Files app and Finder, and nothing marks it
   `isExcludedFromBackup`.
5. **No iCloud capability** (iCloud Drive, CloudKit, iCloud key-value
   storage), so only the phone's own backup copies the data.
6. **No analytics, advertising or tracking libraries,** and no App Tracking
   Transparency prompt.
7. **Not offered on Macs or Apple Vision Pro.** Apple offers iPhone apps on
   Macs with Apple silicon and on Apple Vision Pro by default. Turn both off
   in App Store Connect → Pricing and Availability
   ([Apple's help](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-of-iphone-and-ipad-apps-on-macs-with-apple-silicon)).
   The policy doesn't cover them: it's written for a phone, with its own
   settings and its own backup.

## App Store: the App Privacy answers

In App Store Connect, the English address goes in App Privacy → Privacy
Policy URL, and these answers must match the policy. They're reasoned as the
Play Data safety answers were. Apple counts data as collected only when it
leaves the phone and the developer or a partner keeps it longer than the
request needs ([App privacy details](https://developer.apple.com/app-store/app-privacy-details/)),
so everything kept on the phone, contacts included, is left out. Expo is
the partner here, and its own advice is in
[store privacy declarations](https://docs.expo.dev/eas-update/store-privacy-declarations/).

- **Do you or your third-party partners collect data from this app?** Yes,
  only because of the update check.
- **Data types:** tick only these two.

| Data type                | Purposes                     | Linked to the user | Used for tracking |
| ------------------------ | ---------------------------- | ------------------ | ----------------- |
| Identifiers → Device ID  | App Functionality, Analytics | No                 | No                |
| Diagnostics → Crash Data | App Functionality            | No                 | No                |

- **Device ID** is the random `EAS-Client-ID`. Expo uses it to deliver
  updates and to count installations per version, which the developer sees.
- **Crash Data** is the error message after a new version failed to start.
  Expo deletes it after three days. Apple lists "minimize app crashes" under
  App Functionality, as Expo advises.
- **The IP address:** Expo keeps it with each request. Apple says to declare
  an IP address by what it's used for; it isn't used for location or
  anything else, so these two rows cover it.
- **Not linked:** the ID is random, made on the phone, and the developer has
  no account or other data to tie it to. Apple counts "personal data" under
  privacy laws as linked, and in the EU an ID with an IP address could be
  read that way. Answering Linked would only move the two rows under "Data
  Linked to You".
- **Leave everything else unticked.** Contacts, Contact Info and User
  Content, contact photos included, stay on the phone. Purchases and
  Financial Info: the App Store takes the payment outside the app, and Apple
  doesn't ask developers to declare what Apple itself collects; the app
  keeps only whether Premium is yours, on the phone. Usage Data and other
  Diagnostics: App Store Connect's crash reports and usage numbers come from
  Apple, not from the app.
- **Tracking:** no.

The App Store page will then show "Data Not Linked to You: Identifiers,
Diagnostics".
