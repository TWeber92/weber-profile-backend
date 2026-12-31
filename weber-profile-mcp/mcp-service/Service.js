import { Client, types } from "pg";
import { Workspace } from "../mcp-models/Workspace";
types.setTypeParser(1082, (v) => v);

export class Service {
  constructor(repo) {
    this.#repo = repo;
  }

  #repo;

  async getDocumentation(project) {
    const result = await this.#repo.getDocumentation(project);
    return result;
  }
  getPresentation(type) {
    const presentationDTO = Workspace.from(type);
    return presentationDTO;
  }
  async getProjectData(projectName) {
    const cfg = PROJECT_TABLES[projectName];
    if (!cfg) return { status: 400, body: { error: "Unknown projectName" } };

    const client = new Client({
      connectionString: env.HYPERDRIVE.connectionString,
      ssl: { rejectUnauthorized: false },
    });
    await client.connect();

    const getData = async () => {
      const tables = {};
      for (const [tableName, columns] of Object.entries(cfg.tables)) {
        const sql = `SELECT ${columns.join(", ")} FROM ${cfg.schema}.${tableName}`;
        const { rows } = await client.query(sql);
        tables[tableName] = { columns, rows };
      }
      return tables;
    };
    await client.end();
    return await getData();
  }
}
