# Dr. James Dental Clinic concept

An unlisted concept prototype by Likha Studio. It is not the official Dr. James website. The appointment flow prepares a request for the visitor to send; it does not submit information to a clinic system.

## Run and test

- Run locally with `npm run serve` and open `http://127.0.0.1:4173`.
- Rebuild photo derivatives with `npm run images`.
- Run the browser suite with `npx playwright test`.
- Create review screenshots with `node tests/shots.mjs`.

## Owner verification checklist

- Confirm phone routing for each branch.
- Confirm the branch addresses, hours and map destinations.
- Supply verified Google Maps place IDs if available; the current map links search the exact listed address.
- Confirm the neutral service descriptions marked for confirmation in the source facts.

## Manual real-device checklist

- Check iPhone Safari at 360 px and 390 px widths, including safe-area behavior and the booking sheet.
- Check Android Chrome at 360 px and 390 px widths, including the bottom bar and keyboard.
- Check the site in the Facebook in-app browser.
- Check Open Messenger while logged out of Messenger.
- Check geolocation permission denied and allowed states on a device.
