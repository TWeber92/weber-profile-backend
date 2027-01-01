import { TASK_STATE_TEMPLATE } from "../weber-profile-enum/AgentSystem";

export class ConversationRepository {
  constructor(client) {
    this.#storage = client;
  }

  #storage;

  async getConversation(key) {
    try {
      return await this.#storage.getObject(key);
    } catch (error) {
      console.log(error.code);
      if (error.code === "NoSuchKey") return [];
      throw error;
    }
  }
  async putConversation(key, data) {
    return await this.#storage.putObject(key, data);
  }

  async getTaskState(key) {
    try {
      return await this.#storage.getObject(key);
    } catch (error) {
      console.log(error.code);
      
      if (error.code === "NoSuchKey") return TASK_STATE_TEMPLATE;
      throw error;
    }
  }
  
  async putTaskState(key, data) {
    return await this.#storage.putObject(key, data);
  }

}
