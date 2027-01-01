import { ParameterError } from "../weber-profile-exception/WeberProfileError";
import { Logger } from "../weber-profile-utilities/Logger";

export class ConversationService {
  #repo;

  constructor(repo) {
    this.#repo = repo;
  }

  async getConversationThread(conversationId) {
    if (!conversationId)
      Logger.throw(
        new ParameterError("conversationId is required."),
        "ConversationService.getThread",
      );
    const key = `conversations/${conversationId}/thread.json`;
    return (await this.#repo.getConversation(key)) ?? [];
  }

  async getConversationState(conversationId) {
    if (!conversationId)
      Logger.throw(
        new ParameterError("conversationId is required."),
        "ConversationService.getState",
      );
    const key = `conversations/${conversationId}/state.json`;
    return await this.#repo.getTaskState(key);
  }

  async putConversationThread(conversationId, entries) {
    if (!conversationId || !entries)
      Logger.throw(
        new ParameterError("conversationId and entries are required."),
        "ConversationService.updateThread",
      );
    const key = `conversations/${conversationId}/thread.json`;
    const thread = await this.getConversationThread(conversationId);
    const updatedThread = [
      ...thread,
      ...(Array.isArray(entries) ? entries : [entries]),
    ];
    await this.#repo.putConversation(key, updatedThread);
    return updatedThread;
  }

  async putConversationState(conversationId, updates) {
    if (!conversationId || !updates)
      Logger.throw(
        new ParameterError("conversationId and updates are required."),
        "ConversationService.updateState",
      );
    const key = `conversations/${conversationId}/state.json`;
    const currentState = await this.getConversationThread(conversationId);
    const updatedState = {
      ...(currentState ?? {}),
      ...updates,
    };
    await this.#repo.getTaskState(key, updatedState);
    return updatedState;
  }
}
