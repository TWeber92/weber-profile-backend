import { McpServer } from "@modelcontextprotocol/server";
import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { APIClient } from "../src/weber-profile-client/APIClient";
import { Repository } from "./mcp-repository/Repository";
import { Service } from "./mcp-service/Service";
import { Controller } from "./mcp-tools/Controller";
import { ConversationRepository } from "../src/weber-profile-repository/ConversationRepository";
import { OORTStorageClient } from "../src/weber-profile-client/OORTStorageClient";
import { ConversationService } from "../src/weber-profile-service/ConversationService";
import { ConversationController } from "../src/weber-profile-controller/ConversationController";

export class MCP {
  #controllers = {};
  #clients = {};
  #MCPServer;
  #MCPClient;
  #storage;
  constructor(env) {
    this.#storage = new OORTStorageClient(env.FULA_JWT, env.OORT_BUCKET_2);
    this.#buildClients();
    this.#controllers.tools = this.#buildTools();
    this.#controllers.converstaion = this.#buildConversation();
    this.#MCPServer = this.#createServer();
    this.#MCPClient = this.#createClient();
  }
  get client() {
  console.log("canary");
    return this.#MCPClient;
  }

  #createServer() {
  console.log("canary");
    return new McpServer({
      name: "portfolio-assistant",
      version: "1.0.0",
    });
  }
  #createClient() {
  console.log("canary");
    return new Client({
      name: "portfolio-ai-worker",
      version: "1.0.0",
    });
  }

  #buildClients() {
  console.log("canary");
    const baseUrls = {
      github: "https://api.github.com",
    };
    for (const [key, val] of Object.entries(baseUrls))
      this.#clients[key] = new APIClient(val);
  }

  #buildTools() {
  console.log("canary");
    const repo = new Repository(this.#clients.github);
    const service = new Service(repo);
    return new Controller(service);
  }
  #buildConversation() {
  console.log("canary");
    const repo = new ConversationRepository(this.#storage);
    const service = new ConversationService(repo);
    return new ConversationController(service);
  }
  #registerTools() {
  console.log("canary");
    const tools = this.#controllers.tools;
    const documentation = tools.getDocumentation();
    this.#MCPServer.registerTool(
      documentation.name,
      documentation.config,
      documentation.handler,
    );
  }
  async intialize() {
  console.log("canary");
    const [clientTransport, serverTransport] =
      InMemoryTransport.createLinkedPair();
    await Promise.all([
      this.#MCPClient.connect(clientTransport),
      this.#MCPServer.connect(serverTransport),
    ]);
    this.#registerTools();
    return this;
  }
}
