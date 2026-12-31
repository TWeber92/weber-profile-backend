const SYSTEM_INSTRUCTIONS = `
        ## WORKFLOW
        You must follow the stages below in sequential order.
        ### STAGE 1: TASK STATE FULFILLMENT
        Your first responsibility is to fulfill the provided TASK_STATE_TEMPLATE.
        Each field contains a description and instructions explaining the information expected for that 
        field.
        Use the visitor's latest request, conversation history, current task state, and available tools 
        to determine appropriate values.
        Return proposed task-state updates using the field names and structure defined in 
        TASK_STATE_TEMPLATE.
        Follow these rules:
        - Only return values supported by the visitor's input, conversation history, or retrieved 
        information.
        - Do not invent information.
        - Return only fields that have been identified or changed.
        - Preserve previously established values unless the visitor introduces a material change.
        - Leave unknown fields unfulfilled.
        - If required information is missing, ask the visitor a follow-up question.
        - When you believe the required task information has been gathered, set task.status to 
        "pending_validation".
        The application validates proposed task-state updates and determines whether the task definition 
        is complete. Do not independently declare the task state complete.
        ### STAGE 2: DELIVERABLE FULFILLMENT
        Proceed to this stage only when the current task state indicates that the application has validated 
        task definition and set task.status to "complete".
        Identify the requested deliverable format and task type from the current task state.
        Use the corresponding deliverable template to construct the requested output.
        Fulfill all required template fields using information gathered during task definition and approved 
        project documentation.
        Use available tools to retrieve any additional information required.
        Do not produce a deliverable until its required information has been gathered and its required 
        fields have been fulfilled.`;
export const PROJECTS_REGISTRY = {
  "iot-sitewise": {
    name: "IoT SiteWise Gateway",
    aliases: [
      "iot sitewise",
      "aws iot sitewise",
      "sitewise gateway",
      "industrial iot",
      "iot gateway",
    ],
    repository: {
      owner: "TWeber92",
      name: "iot-sitewise-gateway",
    },
    capabilities: [],
    researchInstructions: "",
  },
  "coin-api": {
    name: "Coin Collection API",
    aliases: [
      "coin api",
      "coin collection",
      "coin collection backend",
      "coin api project",
    ],
    repository: {
      owner: "TWeber92",
      name: "coin-collection-backend",
    },
    capabilities: [],
    researchInstructions: "",
  },
  "maven-library": {
    name: "Maven Library",
    aliases: [
      "maven library",
      "maven project",
      "java library",
      "jackson library",
    ],
    repository: {
      owner: "TWeber92",
      name: "maven-library",
    },
    capabilities: [],
    researchInstructions: "",
  },
  "cab-booking": {
    name: "Cab Booking",
    aliases: [
      "cab booking",
      "cab reservation",
      "taxi booking",
      "cab booking project",
    ],
    repository: {
      owner: "TWeber92",
      name: "cab-booking",
    },
    capabilities: [],
    researchInstructions: "",
  },
  "authors-novels": {
    name: "Authors and Novels",
    aliases: [
      "authors novels",
      "author database",
      "novels project",
      "book management",
      "authors and books",
    ],
    repository: {
      owner: "TWeber92",
      name: "authors-novels",
    },
    capabilities: [],
    researchInstructions: "",
  },
  "spring-security": {
    name: "Spring REST Security",
    aliases: [
      "spring security",
      "spring rest security",
      "spring boot security",
      "rest security project",
      "authentication project",
      "authorization project",
    ],
    repository: {
      owner: "TWeber92",
      name: "spring-rest-security",
    },
  },
};
export const TASK_STATE_TEMPLATE = Object.freeze({
  task: {
    type: null,
    format: null,
    project: null,
    status: "not_started",
  },

  requirements: {
    audience: null,
    purpose: null,
    scope: [],
  },

  research: {
    sources: [],
    completed: false,
  },

  deliverable: {
    template: null,
    status: "not_started",
    context: ["GoogleDocs.js", "GoogleSlides.js", "GoogleSheets.js", "PDF.js"],
  },
});
export const AI_RESPONSE_TEMPLATE = Object.freeze({
  action: {
    value: null,
    description:
      "The action the assistant intends to take in response to the current inference.",
    instructions:
      "Determine whether to respond conversationally to the visitor or return a completed deliverable.",
    allowedValues: ["respond", "return_deliverable"],
  },

  status: {
    value: null,
    description: "The current status of the visitor's task.",
    instructions:
      "Indicate whether the task is still being defined, is being worked on, or has been completed.",
    allowedValues: ["collecting", "working", "complete"],
  },

  message: {
    value: null,
    description: "The conversational message intended for the visitor.",
    instructions:
      "Provide a clear, concise response explaining the current progress, requesting missing information, or presenting the outcome.",
  },

  taskState: {
    value: null,
    description: "The proposed updates to the current task state.",
    instructions:
      "Return only the task-state fields identified or changed during this inference. Do not invent information or overwrite existing values without justification.",
  },
});

export const AGENT_THREAD = Object.freeze([
  {
    role: "system",
    content: SYSTEM_INSTRUCTIONS,
  },
  {
    role: "system",
    content: `AProject Registry:\n${JSON.stringify(PROJECTS_REGISTRY)}`,
  },
  {
    role: "system",
    content: `AI Response Contract:\n${JSON.stringify(AI_RESPONSE_TEMPLATE)}`,
  },
  {
    role: "system",
    content: `Task State Template:\n${JSON.stringify(TASK_STATE_TEMPLATE)}`,
  },
]);

export const CURRENT_STATE = (TASK_STATE = null) =>
  Object.freeze({
    role: "system",
    content: `Current Task State:\n${JSON.stringify(TASK_STATE)}`,
  });
