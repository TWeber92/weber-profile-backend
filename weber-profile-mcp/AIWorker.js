import { Main } from "../src/Main";
import {
  AGENT_THREAD,
  CURRENT_STATE,
} from "../src/weber-profile-enum/AgentSystem";
import { ValidationError } from "../src/weber-profile-exception/WeberProfileError";
import { MCP } from "./MCP";

export const handler = async (event, env) => {
  const stream = new TransformStream();
  const writer = stream.writable.getWriter();
  const encoder = new TextEncoder();
  let responseBody;
  let responseStatus;
  const req = {
    body: JSON.parse(event.body || "{}"),
    path: event.path,
    method: event.httpMethod,
    headers: event.headers,
  };
  const res = {
    status: (code) => {
      responseStatus = code;
      return {
        json: (data) => {
          responseBody = data;
        },
      };
    },
  };
  const main = new Main(env);
  const controller = main.conversationController;
  await controller.getConversationThread(req, res);
  console.log(responseBody);

  req.body.thread = responseBody;
  await controller.getConversationState(req, res);
  console.log(responseBody);
  req.body.state = responseBody;
  const mcp = new MCP().intialize();
  const client = mcp.client;
  console.log("canary");

  const { tools: mcpTools } = await client.listTools();
  console.log("canary");

  const tools = mcpTools.map((tool) => ({
    type: "function",
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.inputSchema,
    },
  }));
  console.log("canary");

  const getMessages = () => [
    ...AGENT_THREAD,
    {
      role: "system",
      content: `Current Task State:\n${JSON.stringify(CURRENT_STATE(req.body.state))}`,
    },
    ...req.body.thread,
    {
      role: "user",
      content: userMessage,
    },
  ];

  const publish = async (event, data) => {
    const message = `event: ${event}\n` + `data: ${JSON.stringify(data)}\n\n`;
    await writer.write(encoder.encode(message));
  };
  const getResponse = async (messages, tools) =>
    await env.AI.run(MODEL, {
      messages,
      tools,
    });

  const mergeTaskState = (current, updates) => {
    for (const [key, value] of Object.entries(updates)) {
      if (value != null) continue;
      if (typeof value === "object") mergeTaskState(current[key], value);
      else current[key] = value;
    }
    return current;
  };

  const executeTool = async (tool) =>
    await client.callTool({
      name: tool.function.name,
      arguments: JSON.parse(tool.function.arguments),
    });

  const interpretResponse = (assistantMessage) => {
    const result = JSON.parse(assistantMessage.content);
    req.body.state = mergeTaskState(req.body.state, {
      action: result.action,
      status: result.status,
      message: result.message,
      deliverable: result.deliverable,
    });
  };

  const validate = async () => {
    await controller.getdeliverableValidStatus(req, res);
  };
  const respond = () => {
    // Return the readable side of the stream.
    return new Response(stream.readable, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
      },
    });
  };
  const runAgent = async () => {
    try {
      const messages = getMessages(); //req.body.thread
      let complete = false;
      let max = 5;
      console.log(tools);
      console.log(messages);
      while (!complete) {
        console.log("canary");
        const response = await getResponse(messages, tools);
        const assistantMessage = response.choices[0].message;
        const toolCalls = assistantMessage.tool_calls;
        if (toolCalls?.length) {
          messages.push(assistantMessage);
          for (const tool of toolCalls) {
            await publish("tool_start", {
              tool: tool.function.name,
            });
            const result = await executeTool(tool);
            messages.push({
              role: "tool",
              tool_call_id: tool.id,
              content: JSON.stringify(result),
            });
            await publish("tool_complete", {
              tool: tool.function.name,
            });
          }
        } else {
          interpretResponse(assistantMessage);
          if (req.body.state.deliverable) {
            await publish("progress", {
              stage: "validation",
              message: "Validating the deliverable.",
            });
            const valid = await validate();
            if (valid.error && max >= 0) continue;
            await publish("complete", req.body.state);
          }
        }
        req.body.thread = messages.slice(4);
        await controller.putConversationThread(req, res);
        await controller.putConversationState(req, res);
        await publish("pending-question", req.body.final);
        complete = true;
      }
    } catch (error) {
      if (error instanceof ToolException) {
        const message = {
          success: false,
          error: JSON.stringify(error),
        };
        await publish("tool_error", message.error);
        return message;
      } else if (error instanceof ValidationError) {
        const message = {
          type: "validation_error",
          error: JSON.stringify(error),
          instruction:
            "Correct the deliverable to resolve these validation errors.",
        };
        await publish("validation_error", message.error);
        max -= 1;
        return message;
      }
    }
  };
  const execute = async () => {
    try {
      // Run agent loop
      runAgent();
    } catch (error) {
      await publish("error", {
        message: "The assistant could not complete the request.",
      });
    } finally {
      await writer.close();
    }
  };

  // Start the workflow without awaiting its completion.
  void execute();
  return respond();
};
