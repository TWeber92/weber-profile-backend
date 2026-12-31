import { McpServer } from "@modelcontextprotocol/server";
import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { APIClient } from "../src/weber-profile-client/APIClient";
import { Repository } from "./mcp-repository/Repository";
import { Service } from "./mcp-service/Service";
import { Controller } from "./mcp-tools/Controller";

export class MCP {
  #controllers = {};
  #clients = {};
  #MCPServer;
  #MCPClient;
  constructor() {
    this.#buildClients();
    this.#controllers.tools = this.#buildTools();
    this.#MCPServer = this.#createServer();
    this.#MCPClient = this.#createClient();
  }
  get client() {
    return this.#MCPClient;
  }

  #createServer() {
    return new McpServer({
      name: "portfolio-assistant",
      version: "1.0.0",
    });
  }
  #createClient() {
    return new Client({
      name: "portfolio-ai-worker",
      version: "1.0.0",
    });
  }

  #buildClients() {
    const baseUrls = {
      github: "https://api.github.com",
    };
    for (const [key, val] of Object.entries(baseUrls))
      this.#clients[key] = new APIClient(val);
  }

  #buildTools() {
    const repo = new Repository(this.#clients.github);
    const service = new Service(repo);
    return new Controller(service);
  }
  #registerTools() {
    const tools = this.#controllers.tools;
    const documentation = tools.getDocumentation();
    this.#MCPServer.registerTool(
      documentation.name,
      documentation.config,
      documentation.handler,
    );
  }
  async intialize() {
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
