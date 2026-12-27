import type { BusinessContextSnapshot } from "@lobbystack/shared";
import type { DomainContext } from "@lobbystack/domain";

import { createConversationAgent } from "../agent";
import { createAgentModel, LIVE_MODEL_ATTEMPT_TIMEOUT_MS, liveDelegationEnvironment } from "../model";
import type { AgentChannel, CallControl } from "../tools";

export type GeminiReceptionistResult = {
  answer: string;
  hangup?: "caller_finished" | "spam" | "abuse";
  transfer?: string;
};

/**
 * Runs one receptionist turn with the same tools website chat and GPT-Live use.
 * Gemini speaks the returned answer; it does not call booking tools itself.
 */
export async function answerGeminiReceptionistRequest(input: {
  domain: DomainContext;
  snapshot: BusinessContextSnapshot;
  channel: Extract<AgentChannel, "voice" | "web_voice">;
  request: string;
  callId?: string;
  conversationId?: string;
  callerPhone?: string;
  intakeOnly?: boolean;
  transfer?: (destination: string) => Promise<boolean>;
}): Promise<GeminiReceptionistResult> {
  const model = createAgentModel(liveDelegationEnvironment(), { attemptTimeoutMs: LIVE_MODEL_ATTEMPT_TIMEOUT_MS });
  if (!model) return { answer: "I couldn't complete that just now." };
  let hangup: GeminiReceptionistResult["hangup"];
  let transfer: string | undefined;
  const callControl: CallControl = {
    hangup: async (reason) => {
      hangup = reason;
    },
    ...(input.transfer ? {
      transfer: async (destination: string) => {
        const started = await input.transfer!(destination);
        if (started) transfer = destination;
        return started;
      },
    } : {}),
  };
  const agent = createConversationAgent({
    model,
    context: {
      domain: input.domain,
      snapshot: input.snapshot,
      channel: input.channel,
      callControl,
      ...(input.callId ? { callId: input.callId } : {}),
      ...(input.conversationId ? { conversationId: input.conversationId } : {}),
      ...(input.callerPhone ? { callerPhone: input.callerPhone } : {}),
      ...(input.intakeOnly ? { intakeOnly: true } : {}),
    },
    directToolAnswers: true,
  });
  try {
    const result = await agent.generate({ prompt: input.request });
    const answer = result.text.trim() || "I couldn't complete that just now.";
    return { answer, ...(hangup ? { hangup } : {}), ...(transfer ? { transfer } : {}) };
  } catch (error) {
    console.error("[gemini] receptionist request failed", error instanceof Error ? error.message : error);
    return { answer: "I couldn't complete that just now." };
  }
}
