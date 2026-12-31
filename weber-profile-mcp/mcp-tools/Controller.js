import z4 from "zod/v4";

export class Controller {
  #service;
  constructor(service) {
    this.#service = service;
  }

  getDocumentation() {
    return {
      name: "get_project_documentation",
      config: {
        description: "Retrieve documentation for an approved project.",
        inputSchema: {
          project: z4.enum([
            "spring-security",
            "iot-sitewise",
            "cab-booking",
            "authors-novels",
            "maven-library",
            "coin-api",
          ]),
        },
      },
      handler: async ({ project }) => {
        const documentation = await this.#service.getDocumentation(project);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(documentation),
            },
          ],
        };
      },
    };
  }
  getPresentation() {
    return {
      name: "get_presentation",
      config: {
        description: "Retrieve the Google Slides presentation DTO template.",
        inputSchema: {
          type: z4.enum(["google_slides, google_docs, google_sheets"]),
        },
      },
      handler: async ({ type }) => {
        const presentation = await this.#service.getPresentation(type);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(presentation),
            },
          ],
        };
      },
    };
  }
  getProjectData() {
    return {
      name: "get_project_data",
      config: {
        description:
          "Retrieve the configured database tables, columns, and records for an approved portfolio project. Use this tool when database structure, table relationships, or actual project data is needed for analysis or documentation.",
        inputSchema: {
          project: z4.enum([
            "spring-security",
            "maven-library",
            "cab-booking",
            "authors-novels",
          ]),
        },
      },
      handler: async ({ project }) => {
        const data = await this.#service.getProjectData(project);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(data),
            },
          ],
        };
      },
    };
  }
}
