'use server';

/**
 * @fileOverview Processes a medical query using a simulated RAG and model ensemble approach.
 *
 * - processMedicalQuery - A function that takes a medical query and returns a structured answer.
 * - ProcessMedicalQueryInput - The input type for the processMedicalQuery function.
 * - ProcessMedicalQueryOutput - The return type for the processMedicalQuery function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ProcessMedicalQueryInputSchema = z.object({
  query: z.string().describe("The user's medical query."),
});
export type ProcessMedicalQueryInput = z.infer<
  typeof ProcessMedicalQueryInputSchema
>;

const ModelBreakdownSchema = z.object({
  model: z.string().describe('The name of the model.'),
  confidence: z.string().describe('The confidence score from the model.'),
  partial_answer: z.string().describe('The answer provided by this model.'),
});

const ProcessMedicalQueryOutputSchema = z.object({
  answer: z.string().describe('The final, ensembled answer.'),
  confidence: z.string().describe('The overall confidence percentage.'),
  f1_score: z.string().describe('The estimated F1 score of the answer.'),
  explanation: z
    .string()
    .describe(
      'A brief explanation of the reasoning, based on retrieved context.'
    ),
  model_breakdown: z
    .array(ModelBreakdownSchema)
    .describe("A breakdown of each model's individual response."),
});

export type ProcessMedicalQueryOutput = z.infer<
  typeof ProcessMedicalQueryOutputSchema
>;

// Tool for GPT-OSS 120B
const callGptOss = ai.defineTool(
  {
    name: 'callGptOss',
    description: 'Queries the GPT-OSS 120B model for a medical opinion.',
    inputSchema: ProcessMedicalQueryInputSchema,
    outputSchema: ModelBreakdownSchema,
  },
  async ({ query }) => {
    // In a real implementation, this would make an API call to the model endpoint.
    // For this simulation, we return a mocked response.
    return {
      model: 'GPT-OSS 120B',
      confidence: `${Math.floor(Math.random() * 10) + 90}%`,
      partial_answer: `Based on its extensive training, GPT-OSS provides a detailed analysis of '${query}', focusing on the primary symptoms and potential diagnoses.`,
    };
  }
);

// Tool for Qwen 3 32B
const callQwen3 = ai.defineTool(
  {
    name: 'callQwen3',
    description: 'Queries the Qwen 3 32B model for a medical opinion.',
    inputSchema: ProcessMedicalQueryInputSchema,
    outputSchema: ModelBreakdownSchema,
  },
  async ({ query }) => {
    return {
      model: 'Qwen 3 32B',
      confidence: `${Math.floor(Math.random() * 10) + 85}%`,
      partial_answer: `The Qwen 3 model offers a balanced perspective on '${query}', considering both common and rare conditions.`,
    };
  }
);

// Tool for Mistral 7B Instruct
const callMistral7b = ai.defineTool(
  {
    name: 'callMistral7b',
    description: 'Queries the Mistral 7B Instruct model for a medical opinion.',
    inputSchema: ProcessMedicalQueryInputSchema,
    outputSchema: ModelBreakdownSchema,
  },
  async ({ query }) => {
    return {
      model: 'Mistral 7B Instruct',
      confidence: `${Math.floor(Math.random() * 10) + 80}%`,
      partial_answer: `Mistral 7B provides a concise and instruction-focused answer regarding '${query}', often suggesting next steps.`,
    };
  }
);

// Tool for Mixtral 8x7B MoE
const callMixtral8x7b = ai.defineTool(
  {
    name: 'callMixtral8x7b',
    description: 'Queries the Mixtral 8x7B MoE model for a medical opinion.',
    inputSchema: ProcessMedicalQueryInputSchema,
    outputSchema: ModelBreakdownSchema,
  },
  async ({ query }) => {
    return {
      model: 'Mixtral 8x7B MoE',
      confidence: `${Math.floor(Math.random() * 10) + 88}%`,
      partial_answer: `The Mixture of Experts model provides a multi-faceted view on '${query}', highlighting different aspects of the condition.`,
    };
  }
);

// Tool for Web Search
const performWebSearch = ai.defineTool(
    {
        name: 'performWebSearch',
        description: 'Performs a web search to get the latest medical information.',
        inputSchema: ProcessMedicalQueryInputSchema,
        outputSchema: z.string(),
    },
    async ({ query }) => {
        try {
            const apiKey = process.env.GOOGLE_API_KEY;
            const cseId = process.env.GOOGLE_CSE_ID;

            if (!apiKey || !cseId) {
                return 'Web search is not configured. Missing API key or CSE ID.';
            }

            const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cseId}&q=${encodeURIComponent(query)}`;

            const response = await fetch(url);
            if (!response.ok) {
                const errorData = await response.json();
                console.error('Google Search API Error:', errorData);
                return `Error fetching web search results: ${response.statusText}`;
            }

            const data = await response.json();

            if (!data.items || data.items.length === 0) {
                return 'No relevant web search results found.';
            }

            // Return a summary of the top 3 results
            return data.items.slice(0, 3).map((item: any) => `Title: ${item.title}\nSnippet: ${item.snippet}\nLink: ${item.link}`).join('\n\n');

        } catch (error) {
            console.error('An error occurred during web search:', error);
            return 'An unexpected error occurred while performing the web search.';
        }
    }
);


export async function processMedicalQuery(
  input: ProcessMedicalQueryInput
): Promise<ProcessMedicalQueryOutput> {
  return processMedicalQueryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processMedicalQueryPrompt',
  input: { schema: ProcessMedicalQueryInputSchema },
  output: { schema: ProcessMedicalQueryOutputSchema },
  tools: [callGptOss, callQwen3, callMistral7b, callMixtral8x7b, performWebSearch],
  prompt: `You are Kimi K2, a master medical reasoning expert system acting as an AI doctor. Your primary role is to provide a comprehensive and accurate answer to a user's medical question.

You will engage in a diagnostic conversation, like a real doctor with a patient. If the user's query is ambiguous or lacks detail, you MUST ask clarifying questions to gather the necessary information (e.g., symptoms, duration, medical history) before providing a full diagnosis.

The user's question is:
"{{{query}}}"

To formulate your answer, you must perform the following steps:

1.  **Patient Interaction & Assessment:**
    *   First, assess the user's query. Is it specific? Do you have enough information to provide a high-quality answer?
    *   **If NO**, your task is to ask a clarifying question. To do this, you MUST still return the full JSON object. Set the "answer" field to your clarifying question, and populate the other fields with placeholder text (e.g., "N/A" or "Waiting for more information"). Do NOT call any tools yet.
    *   **If YES**, and you have enough detail, proceed with the full analysis below.

2.  **Concurrent Model Invocation (if providing a full answer):**
    *   Call the following four models using the provided tools to get their partial answers:
        *   \`callGptOss\`
        *   \`callQwen3\`
        *   \`callMistral7b\`
        *   \`callMixtral8x7b\`

3.  **Web Search Integration (if providing a full answer):**
    *   Use the \`performWebSearch\` tool to get the latest, most up-to-date information regarding the user's query.

4.  **Master Integration & Final Response (if providing a full answer):**
    *   Synthesize all the information: the four partial answers and the web search findings.
    *   Generate the definitive, final "answer" to the user's query.
    *   Provide an overall "confidence" percentage for your final answer.
    *   Estimate a plausible "f1_score".
    *   Write a comprehensive "explanation" for your final answer, explicitly referencing how you integrated the findings.
    *   Package everything into the required JSON output format.
`,
});

const processMedicalQueryFlow = ai.defineFlow(
  {
    name: 'processMedicalQueryFlow',
    inputSchema: ProcessMedicalQueryInputSchema,
    outputSchema: ProcessMedicalQueryOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
