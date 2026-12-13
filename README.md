<div align="center">
  <img src="public/logo.png" width="80" alt="Agentic Chat app icon">

  <h1>Agentic Chat</h1>

  <p><strong>One conversation for your research, files, and apps.</strong></p>

  <p>
    <a href="https://agentic.pragnyaa.in">Open Agentic Chat</a> ·
    <a href="./SETUP.md">Setup guide</a> ·
    <a href="./docs/FEATURES.md">Features</a>
  </p>

  <img src=".github/readme/hero.webp" alt="Agentic Chat landing page over a blue mountain landscape, with Start chatting and Watch demo buttons">
</div>

Agentic Chat is an AI workspace where agents search the web, read your files, and work across your apps in one conversation. You bring your own OpenAI API key, which is stored encrypted and only used from the server.

Ask a question and the request is routed to the context it needs: memory, documents, vision, web pages, or tools. Watch the answer stream in along with the thinking and tool activity behind it, answer clarifying questions in place, and approve sensitive actions before they run. When the answer is ready, branch from an earlier message, export the conversation, or share it with a public link.

Conversations are stored in PostgreSQL with pgvector, which also powers document retrieval and semantic caching. Memory carries useful context from one conversation to the next.

## Everything in one workspace

- **Documents you can question.** Chat with PDF, Word, Excel, CSV, text, and image files, with citations.
- **Web research.** Search the web, read linked pages, or hand a larger question to deep research.
- **Your apps, connected.** Gmail, Calendar, Drive, Docs, Sheets, Slack, Notion, GitHub, and Linear through Composio.
- **Control without friction.** Send, delete, share, and other sensitive actions wait for your approval.
- **Memory that carries over.** Pick up context from earlier conversations.
- **Artifacts with live preview.** Build HTML, React components, SVG, and Mermaid diagrams beside the chat.
- **Room to try again.** Edit or regenerate a message and move between versions.
- **Export and share.** Save as JSON, Markdown, or PDF, or publish a redacted public link.

## Get started

### Web app

Open [agentic.pragnyaa.in](https://agentic.pragnyaa.in), sign in with Google, and add your OpenAI API key.

### From source

Agentic Chat requires Node.js 22 or newer, pnpm, and PostgreSQL with the `vector` and `pgcrypto` extensions.

```sh
git clone https://github.com/shubho0908/agentic-chat.git
cd agentic-chat
pnpm install
cp .env.example .env
```

Fill in `.env` as described in the [setup guide](./SETUP.md), then create the database tables and start the app:

```sh
pnpm db:push
pnpm dev
```

## Supported models

The model picker is built at runtime, so new OpenAI releases appear without a code change. It offers the newest model of each GPT tier your API key can call, with limits, prices and reasoning levels from [models.dev](https://models.dev). Tiers with no release in six months drop off.

## Documentation

- [Setup guide](./SETUP.md)
- [Features](./docs/FEATURES.md)
- [Jev decision layer](./docs/JEV.md)
- [RAG quality](./docs/rag/QUALITY.md)
