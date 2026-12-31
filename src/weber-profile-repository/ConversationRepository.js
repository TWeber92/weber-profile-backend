export class ConversationRepository {
  constructor(client) {
    this.#storage = client;
  }

  #storage;

  
  async getConversation(key) {
    return await this.#storage.getObject(key);
  }
  async putConversation(key, data) {
    return await this.#storage.putObject(key, data);
  }
}
