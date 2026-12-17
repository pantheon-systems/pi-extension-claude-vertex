import assert from "node:assert/strict";
import { test } from "node:test";
import { type ProviderRequest, readTranscript, type TranscriptHelpers } from "./transcript.ts";

type Message = { role: string; content?: string; toolsAdded?: string[] };
type Request = ProviderRequest<Message, string>;
type Case = { name: string; context: Request; helpers: TranscriptHelpers<Message, string>; expected: Request };

const helpers: TranscriptHelpers<Message, string> = {
  getCurrentSystemPrompt: (messages) =>
    messages.filter((m) => m.role === "system").map((m) => m.content ?? "").join("\n"),
  getCurrentTools: (messages) => messages.flatMap((m) => (m.role === "system" ? (m.toolsAdded ?? []) : [])),
};

const user: Message = { role: "user", content: "hi" };
const system: Message = { role: "system", content: "be brief", toolsAdded: ["bash", "read"] };

const cases: Case[] = [
  {
    name: "pi 0.86+ carries prompt and tools in a system message",
    context: { messages: [system, user] },
    helpers,
    expected: { systemPrompt: "be brief", tools: ["bash", "read"], messages: [user] },
  },
  {
    name: "pi 0.85 carries prompt and tools on the context",
    context: { systemPrompt: "legacy", tools: ["bash"], messages: [user] },
    helpers: {},
    expected: { systemPrompt: "legacy", tools: ["bash"], messages: [user] },
  },
  {
    name: "a later system message is dropped from the messages sent",
    context: { messages: [system, user, { role: "system", content: "now terse" }, user] },
    helpers,
    expected: { systemPrompt: "be brief\nnow terse", tools: ["bash", "read"], messages: [user, user] },
  },
  {
    name: "no prompt and no helpers leaves both unset",
    context: { messages: [user] },
    helpers: {},
    expected: { systemPrompt: undefined, tools: undefined, messages: [user] },
  },
];

for (const c of cases) {
  test(c.name, () => {
    assert.deepEqual(readTranscript(c.context, c.helpers), c.expected);
  });
}
