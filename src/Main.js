import { OORTStorageClient } from "./weber-profile-client/OORTStorageClient";
import { ConversationController } from "./weber-profile-controller/ConversationController";
import { ProjectController } from "./weber-profile-controller/ProjectController";
import { RateLimitController } from "./weber-profile-controller/RateLimitController";
import { ConversationRepository } from "./weber-profile-repository/ConversationRepository";
import { ProjectRepository } from "./weber-profile-repository/ProjectRepository";
import { RateLimitRepository } from "./weber-profile-repository/RateLimitRepository";
import { ConversationService } from "./weber-profile-service/ConversationService";
import { ProjectService } from "./weber-profile-service/ProjectService";
import { RateLimitService } from "./weber-profile-service/RateLimitService";
import { Logger } from "./weber-profile-utilities/Logger";

export class Main {
  constructor(env) {
    console.log(env);
    
    Logger.setup();
    this.#oort = new OORTStorageClient(
      env.FULA_JWT,
      env.OORT_BUCKET_2,
    );
    this.projectController = this.#buildProjectController();
    this.limitController = this.#buildRateLimitController();
    this.conversationController = this.#buildConversationController()
  }
  #oort;

  #buildProjectController() {
    const repo = new ProjectRepository(this.#oort);
    const service = new ProjectService(repo);
    return new ProjectController(service);
  }
  #buildConversationController() {
    const repo = new ConversationRepository(this.#oort);
    const service = new ConversationService(repo);
    return new ConversationController(service);
  }
  #buildRateLimitController() {
    const repo = new RateLimitRepository(this.#oort);
    const service = new RateLimitService(repo);
    return new RateLimitController(service);
  }
}
