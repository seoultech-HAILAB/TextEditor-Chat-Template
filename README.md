This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

<img width="1509" height="853" alt="image" src="https://github.com/user-attachments/assets/48817c8b-e0e1-47c1-bbb2-5e9f2327813a" />

## Getting Started

1) Add env vars:

```bash
cp .env.local.example .env.local
```

Then set `OPENAI_API_KEY` in `.env.local`.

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

This project renders a split layout:

- Left: Tiptap editor
- Right: streaming chat (`/api/chat`) using AI SDK UI (`useChat`)

The editor content is **not** sent to the chat API.

## Data saving

- Chat logs: `data/chat-log.jsonl` (written on each assistant finish / error)
- Submissions (Editor “Submit”): `data/submissions/*.json` (includes editor text/html + chat messages)

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
