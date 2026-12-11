# ReelMela email — reelmela.in

Verified working 11 Dec 2026. Free setup: ImprovMX forwarding in, Gmail send-as out.

## Addresses

| Address | Receives | Sends |
|---|---|---|
| admin@reelmela.in | Yes | Yes |
| hello@reelmela.in | Yes | Yes |
| support@reelmela.in | Yes | Yes |

All three forward to **vibehai414@gmail.com** (the ReelMela contact mailbox).

## How it works

- **Inbound (receiving):** ImprovMX (free plan). MX records on reelmela.in:
  - `10 mx1.improvmx.com`
  - `20 mx2.improvmx.com`
- **Outbound (sending):** Gmail "Send mail as" on vibehai414@gmail.com.
  SPF on reelmela.in: `v=spf1 include:spf.improvmx.com include:_spf.google.com ~all`
- **Public contact on the website (from 11 Dec 2026):** hello@reelmela.in for general contact, support@reelmela.in for help, admin@reelmela.in for legal/PRO applications. vibehai414@gmail.com is now only the private mailbox behind them — it no longer appears on the live site.

## Verification done 11 Dec 2026

- **Inbound proven:** Gmail's own "Send Mail as" verification mails to admin@ (15:43 IST), hello@ (15:46 IST) and support@ (15:50 IST) all landed in the vibehai414@gmail.com inbox. Mail addressed to the aliases only arrives if ImprovMX forwarding works.
- **Outbound proven:** test mail sent from each alias to vibehai414@gmail.com and delivered to the inbox:
  - support@ — 16:02 IST
  - hello@ — 16:03 IST
  - admin@ — 16:03 IST
- The send-as verification links in the three Gmail confirmation mails were clicked before the tests (sending is rejected until each alias is confirmed).

## Manage it

- **Aliases / forwarding destination:** ImprovMX dashboard (the account that owns the reelmela.in domain there).
- **Send-as addresses:** Gmail → Settings → Accounts and Import → "Send mail as". Removing an alias there stops sending from it; mail to it still forwards until the alias is removed in ImprovMX.
- **DNS:** GoDaddy (reelmela.in zone). Do not remove the MX records or the site's GitHub Pages A records.

## Notes

- Set up outside the main chat (DNS + Gmail settings done by the user / another session, 11 Dec 2026). This file is the record of what was verified, not the setup itself.
- ImprovMX free tier forwards to one destination mailbox. Adding a fourth alias is free; changing the destination needs the ImprovMX dashboard.
- If a "Send mail as" address ever stops working, check Gmail Settings first (it can be re-verified with a fresh confirmation mail), then the MX records.
