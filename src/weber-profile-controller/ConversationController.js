export class ConversationController {
  constructor(service) {
    this.#service = service;
  }

  #service;

  async getConversationThread(req, res) {
    const { conversationId } = req.body;
    console.log(conversationId);
    
    const result = await this.#service.getConversationThread(conversationId);
    res.status(200).json({ data: result });
  }
  async getConversationState(req, res) {
    const { conversationId } = req.body;
    const result = await this.#service.getConversationState(conversationId);
    res.status(200).json({ data: result });
  }
  async putConversationThread(req, res) {
    const { conversationId, userMessage } = req.body;
    const result = await this.#service.putConversationThread(
      conversationId,
      userMessage,
    );
    res.status(200).json({ data: result });
  }
  async putConversationState(req, res) {
    const { conversationId, userMessage } = req.body;
    const result = await this.#service.putConversationState(
      conversationId,
      userMessage,
    );
    res.status(200).json({ data: result });
  }
}
