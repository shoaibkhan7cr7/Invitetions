# Mehraab invitation studio

## Local use

Use Node.js 24 and npm. Keep the Supabase variables unset for local publishing.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1 --port 3210
```

Open [the studio](http://127.0.0.1:3210/). For development use `npm.cmd run dev -- --hostname 127.0.0.1 --port 3210` after stopping the production server. Run `node --test tests/invitation.test.mjs` to check the invitation rules.

The starter names, venue and date are examples. Change them before publishing. All function times use India Standard Time. Tap the floral doors to hear the selected instrumental loop and see the card. The language switch translates built-in wording. Names, addresses and custom messages appear as entered.

Scratch 40% of the gold panel to reveal the date and remaining sections. Drag with a finger or mouse, or focus the panel and use the arrow keys to scratch. Replay resets the panel.

Step 6 saves a published copy under `.local-cards/`. Use **Update invitation** to keep its link. Keep the same browser profile and origin for the editor. The draft, guest list and local editing key are stored there. Clearing site data loses that access. Back up the published files separately.

The local server listens on this computer only. A link beginning with `127.0.0.1` cannot be opened from a guest's phone. WhatsApp also needs a public URL to fetch its preview.

Individual links include a name, language and random ID in their URL fragment. Anyone with the link can read or change that greeting. **Status** reports which link IDs opened the doors. It does not verify identity or attendance. Phone numbers are used when you select WhatsApp and are omitted from the published invitation.

## Optional hosted storage

1. In a dedicated Supabase project run [the schema](supabase/schema.sql) once. Configure email sign-in and the studio origin in the Auth redirect allowlist.
2. Set all three values listed in [.env.example](.env.example) in the hosting environment. Keep the secret key on the server. Rebuild after changing public variables.
3. Deploy the Next.js app with server support and HTTPS. Open the hosted editor, enter the invitation, sign in via the email link and publish. Local drafts and files stay on the original machine.

Only the server accesses the tables. Invitations are readable by anyone with their URL. Before opening registration to the public, configure request limits for publishing and guest-open submissions.

