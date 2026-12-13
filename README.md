This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Feature inventory and implementation plan

- [JSON implementations](docs/json-implementations.md): implemented and unfinished operations, grouped by purpose.
- [DevTools direction and delivery plan](docs/devtools-plan.md): JSON-first sequence, acceptance criteria, and boundaries for future format modules.
- [Historical roadmap](roadmap.md): earlier F001–F144 feature descriptions; use the inventory for current status.

## Getting Started

### PDF viewer

Open `/pdf#base64=<URL-encoded PDF base64>` to display a PDF. For example:

```ts
const url = new URL("https://json-lens.k8pai.com/pdf")
url.hash = new URLSearchParams({ base64: pdfBase64 }).toString()
window.open(url.toString(), "_blank", "noopener,noreferrer")
```

The viewer accepts standard base64, URL-safe base64, and
`data:application/pdf;base64,...`. Fragment payloads stay in the browser and bypass
server/proxy request-size limits. The original `/pdf?base64=...` form remains
supported for small payloads, but a real PDF can produce HTTP 431/414 before the
page loads (for example, a 62 KB PDF produces roughly 83,000 base64 characters).
Use `#base64=...` for PDF links, rather than appending content as `/pdf/...`.
If both fragment and query payloads are supplied, the fragment takes precedence.

The viewer removes `base64` from the query and fragment using browser history
without reloading, including when input is invalid. Other query parameters and
unrelated fragment content are preserved. PDFs remain in memory only: refreshing,
closing, or leaving the viewer clears the document, and the cleaned `/pdf` URL
does not share it. Reopen the original full URL to load it again.

The page also supports pasting base64, opening local PDFs up to 25 MiB, downloading,
and opening the PDF in a separate tab. Preview and print controls use the browser's
PDF viewer; browsers without inline PDF support can use Open in tab or Download.
Signature checks reject non-PDF content; damaged PDFs are handled by the browser.

Browser URL length limits still apply to fragment links. Use local upload for
larger PDFs. With the legacy query form, the initial URL reaches the hosting server
and may appear in request logs; removing it from the address bar does not erase logs.
The base64 decoder is separate from PDF validation to support future format viewers.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
