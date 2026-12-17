export interface TranscriptHelpers<M, T> {
  getCurrentSystemPrompt?: (messages: readonly M[]) => string;
  getCurrentTools?: (messages: readonly M[]) => T[];
}

export interface ProviderRequest<M, T> {
  systemPrompt?: string;
  tools?: T[];
  messages: M[];
}

export function readTranscript<M extends { role: string }, T>(
  context: ProviderRequest<M, T>,
  helpers: TranscriptHelpers<M, T>,
): ProviderRequest<M, T> {
  return {
    systemPrompt: context.systemPrompt ?? helpers.getCurrentSystemPrompt?.(context.messages),
    tools: context.tools ?? helpers.getCurrentTools?.(context.messages),
    messages: context.messages.filter((message) => message.role !== "system"),
  };
}
