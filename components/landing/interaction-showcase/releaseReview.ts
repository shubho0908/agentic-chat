import { MessageRole, ToolStatus, type Message, type ToolActivity } from "@/lib/schemas/chat";
import { releaseNote } from "../releaseNote";

export const prompt: Message = {
  role: MessageRole.USER,
  content: "What shipped in v2.4? Check Drive, Linear and GitHub. Draft a recap for #releases and ask me before posting.",
};

const reads: ToolActivity[] = [
  {
    toolCallId: "pulls",
    toolName: "GITHUB_FIND_PULL_REQUESTS",
    args: { query: "repo:atlas/web milestone:2.4 is:merged" },
    result: ["#482 Saved views (APP-71)", "#489 CSV export (APP-74)"],
    timestamp: 0,
    status: ToolStatus.Completed,
  },
  {
    toolCallId: "issues",
    toolName: "LINEAR_SEARCH_ISSUES",
    args: { query: "Atlas v2.4" },
    result: ["APP-71 Saved views: Done", "APP-74 CSV export: Done", "APP-81 SSO: Done"],
    timestamp: 0,
    status: ToolStatus.Completed,
  },
  {
    toolCallId: "plan",
    toolName: "GOOGLEDRIVE_LIST_FILES",
    args: { q: "name = 'v2.4 release plan'" },
    result: { id: "atlas-v2-4", name: "v2.4 release plan" },
    timestamp: 0,
    status: ToolStatus.Completed,
  },
  {
    toolCallId: "scope",
    toolName: "GOOGLEDOCS_GET_DOCUMENT_BY_ID",
    args: { documentId: "atlas-v2-4" },
    result: "v2.4: Saved views, CSV export and SSO. Only announce changes in the production build.",
    timestamp: 2400,
    status: ToolStatus.Completed,
  },
  {
    toolCallId: "build",
    toolName: "GITHUB_LIST_COMMITS",
    args: { owner: "atlas", repo: "web", sha: "v2.4" },
    result: ["#489 CSV export", "#482 Saved views", "Release v2.3"],
    timestamp: 2400,
    status: ToolStatus.Completed,
  },
  {
    toolCallId: "sso",
    toolName: "GITHUB_FIND_PULL_REQUESTS",
    args: { query: "repo:atlas/web APP-81" },
    result: { number: 496, title: "Single sign-on", state: "open", checks: "Pending" },
    timestamp: 5000,
    status: ToolStatus.Completed,
  },
];

// Simultaneous reads start together. Only expose results once their batch finishes.
function releaseCheck(started: number, completed: number, content: string): Message {
  return {
    role: MessageRole.ASSISTANT,
    content,
    toolActivities: reads.slice(0, started).map((call, index) =>
      index < completed ? call : { ...call, status: ToolStatus.Calling, result: undefined },
    ),
  };
}

const findings = releaseCheck(6, 6, [
  "**2 of 3 planned changes shipped in v2.4.**",
  "- **Saved views** (#482) and **CSV export** (#489) are in the release tag.",
  "- **Single sign-on** is marked Done in Linear (APP-81), but PR #496 is still open.",
].join("\n\n"));

export const chapters = [
  {
    name: "Gather",
    label: "Gather the evidence",
    detail: "Check Drive, Linear and GitHub in parallel.",
    frames: [
      { duration: 2800, message: releaseCheck(3, 0, "I’ll compare the release plan with the merged pull requests and completed issues.") },
      { duration: 3300, message: releaseCheck(5, 3, "Linear shows three completed issues. GitHub shows two merged pull requests. I’ll check the release tag.") },
    ],
    snapshot: releaseCheck(5, 5, "The plan lists three features. Linear marks all three as done, but only two changes made it into v2.4."),
  },
  {
    name: "Verify",
    label: "Verify what shipped",
    detail: "Follow the missing change back to its pull request.",
    frames: [
      { duration: 3200, message: releaseCheck(6, 5, "Single sign-on is missing from the release tag. I’ll check the pull request linked to APP-81.") },
      { duration: 6500, message: findings },
    ],
    snapshot: findings,
  },
  {
    name: "Review",
    label: "Review the post",
    detail: "Approve the Slack message or keep it as a draft.",
    frames: [],
    snapshot: findings,
  },
];

const send = {
  name: "SLACK_SEND_MESSAGE",
  args: {
    channel: "#releases",
    text: releaseNote,
  },
};

export const approval: Message = {
  role: MessageRole.ASSISTANT,
  content: "",
  metadata: {
    humanInTheLoopStatus: "pending",
    humanInTheLoopRequest: { toolCalls: [send] },
  },
};

export const approved: Message = {
  role: MessageRole.ASSISTANT,
  content: `Posted to **${send.args.channel}** in the demo workspace.\n\n> ${releaseNote}`,
  toolActivities: [{
    toolCallId: "recap",
    toolName: send.name,
    args: send.args,
    status: ToolStatus.Completed,
    timestamp: 15800,
    result: { channel: send.args.channel, ok: true },
  }],
};

export const denied: Message = {
  role: MessageRole.ASSISTANT,
  content: `**Nothing was posted.** Here’s your draft:\n\n> ${releaseNote}`,
};
