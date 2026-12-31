export class ConversationRepository {
  constructor(client) {
    this.#storage = client;
  }

  #storage;

  
  async getSchema(key) {
    return await this.#storage.getObject(key);
  }
  async putSchema(key, data) {
    return await this.#storage.putObject(key, data);
  }
}
