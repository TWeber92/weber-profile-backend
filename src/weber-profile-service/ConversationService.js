import { ParameterError } from "../weber-profile-exception/WeberProfileError";
import { Logger } from "../weber-profile-utilities/Logger";

export class ConversationService {
  #repo;

  constructor(repo) {
    this.#repo = repo;
  }

  async getConverstationThread(conversationId) {
    if (!conversationId)
      Logger.throw(
        new ParameterError("conversationId is required."),
        "ConversationService.getThread",
      );
    const key = `conversations/${conversationId}/thread.json`;
    return (await this.#repo.getConversation(key)) ?? [];
  }

  async getConverstationState(conversationId) {
    if (!conversationId)
      Logger.throw(
        new ParameterError("conversationId is required."),
        "ConversationService.getState",
      );
    const key = `conversations/${conversationId}/state.json`;
    return await this.#repo.getConversation(key);
  }

  async putConverstationThread(conversationId, entries) {
    if (!conversationId || !entries)
      Logger.throw(
        new ParameterError("conversationId and entries are required."),
        "ConversationService.updateThread",
      );
    const key = `conversations/${conversationId}/thread.json`;
    const thread = await this.getConversation(conversationId);
    const updatedThread = [
      ...thread,
      ...(Array.isArray(entries) ? entries : [entries]),
    ];
    await this.#repo.putConversation(key, updatedThread);
    return updatedThread;
  }

  async putConverstationState(conversationId, updates) {
    if (!conversationId || !updates)
      Logger.throw(
        new ParameterError("conversationId and updates are required."),
        "ConversationService.updateState",
      );
    const key = `conversations/${conversationId}/state.json`;
    const currentState = await this.getConversation(conversationId);
    const updatedState = {
      ...(currentState ?? {}),
      ...updates,
    };
    await this.#repo.putConversation(key, updatedState);
    return updatedState;
  }
}
