import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatVertexAI } from "@langchain/google-vertexai";
import z from "zod";

const provider = process.argv[2];
const method = process.argv[3];

if (!provider || !method) {
  console.error("Usage: bun index.ts <provider> <method>");
  process.exit(1);
}

console.log(`Running ${provider} ${method}`);

const response = await getModel(provider)
  .withStructuredOutput(
    z.object({
      name: z.string().describe("Full name of the person"),
    }),
    {
      includeRaw: true,
      method: getMethod(method),
    }
  )
  .invoke([
    new SystemMessage(
      "Generate a random name of a person in the given country"
    ),
    new HumanMessage("Japan"),
  ]);

console.log(response.raw);
console.log("Name: ", response.parsed.name);

export function getModel(provider: string) {
  if (provider === "gemini") {
    return new ChatGoogleGenerativeAI({
      model: "gemini-2.5-flash",
      apiKey: process.env.GOOGLE_KEY,
    });
  } else if (provider === "vertex") {
    return new ChatVertexAI({
      model: "gemini-2.5-flash",
      authOptions: {
        projectId: process.env.GOOGLE_PROJECT,
      },
    });
  }

  throw new Error(`Unknown provider: ${provider}`);
}

export function getMethod(method: string) {
  if (method === "schema") {
    return "jsonSchema" as const;
  } else if (method === "function") {
    return "functionCalling" as const;
  } else {
    throw new Error(`Unknown method: ${method}`);
  }
}
