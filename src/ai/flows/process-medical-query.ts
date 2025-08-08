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

const callGptOss120b = ai.defineTool(
  {
    name: 'callGptOss120b',
    description: 'Queries the GPT-OSS 120B model for a medical opinion.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: ModelBreakdownSchema,
  },
  async ({ query }) => {
    return {
      model: 'GPT-OSS 120B',
      confidence: `${Math.floor(Math.random() * 10) + 90}%`,
      partial_answer: `Based on its extensive training, GPT-OSS 120B provides a detailed analysis of '${query}', focusing on the primary symptoms and potential diagnoses.`,
    };
  }
);

const callQwen3 = ai.defineTool(
  {
    name: 'callQwen3',
    description: 'Queries the Qwen 3 32B model for a medical opinion.',
    inputSchema: z.object({ query: z.string() }),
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

const callGptOss20b = ai.defineTool(
  {
    name: 'callGptOss20b',
    description: 'Queries the GPT-OSS 20B model for a medical opinion.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: ModelBreakdownSchema,
  },
  async ({ query }) => {
    return {
      model: 'GPT-OSS 20B',
      confidence: `${Math.floor(Math.random() * 10) + 80}%`,
      partial_answer: `GPT-OSS 20B provides a concise and instruction-focused answer regarding '${query}', often suggesting next steps.`,
    };
  }
);

const callKimiK2 = ai.defineTool(
  {
    name: 'callKimiK2',
    description: 'Queries the Kimi K2 model for a medical opinion.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: ModelBreakdownSchema,
  },
  async ({ query }) => {
    return {
      model: 'Kimi K2',
      confidence: `${Math.floor(Math.random() * 10) + 88}%`,
      partial_answer: `The Kimi K2 model provides a multi-faceted view on '${query}', highlighting different aspects of the condition.`,
    };
  }
);

const performWebSearch = ai.defineTool(
    {
        name: 'performWebSearch',
        description: 'Performs a web search to get the latest medical information.',
        inputSchema: z.object({ query: z.string() }),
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
            return data.items.slice(0, 3).map((item: any) => `Title: ${item.title}\nSnippet: ${item.snippet}\nLink: ${item.link}`).join('\n\n');
        } catch (error) {
            console.error('An error occurred during web search:', error);
            return 'An unexpected error occurred while performing the web search.';
        }
    }
);

const MasterPromptInputSchema = z.object({
  query: z.string(),
  model_breakdown: z.array(ModelBreakdownSchema),
});

const prompt = ai.definePrompt({
  name: 'processMedicalQueryPrompt',
  input: { schema: MasterPromptInputSchema },
  output: { schema: ProcessMedicalQueryOutputSchema },
  tools: [performWebSearch],
  prompt: `You are a master medical reasoning expert system acting as an AI doctor. Your primary role is to provide the single most comprehensive and accurate answer to a user's medical question by synthesizing the opinions of an expert panel of AI models and conducting a web search.

The user's original question is:
"{{{query}}}"

You have been provided with the initial analyses from four different specialist models:
---
{{#each model_breakdown}}
Model: {{model}}
Confidence: {{confidence}}
Partial Answer: {{{partial_answer}}}
---
{{/each}}

Your task is to perform the following steps:

1.  **Synthesize the Expert Opinions**: Review the partial answers from the four models. Identify areas of consensus and disagreement.

2.  **Enhance with Web Search**: Use the \`performWebSearch\` tool with the original user query to get the latest, most up-to-date information.

3.  **Formulate the Master Response**:
    *   Synthesize all the information: the four partial answers and the web search findings.
    *   Generate the definitive, final "answer" to the user's query.
    *   Provide an overall "confidence" percentage for your final answer, based on the confidence of the panel and the web results.
    *   Estimate a plausible "f1_score".
    *   Write a comprehensive "explanation" for your final answer, explicitly referencing how you integrated the findings from the expert panel and the web search.
    *   Return the original model breakdown provided to you.
    *   Package everything into the required JSON output format.
`,
});

export async function processMedicalQuery(
  input: ProcessMedicalQueryInput
): Promise<ProcessMedicalQueryOutput> {
  return processMedicalQueryFlow(input);
}

const processMedicalQueryFlow = ai.defineFlow(
  {
    name: 'processMedicalQueryFlow',
    inputSchema: ProcessMedicalQueryInputSchema,
    outputSchema: ProcessMedicalQueryOutputSchema,
  },
  async (input) => {
    // Step 1: Concurrently call the four specialist models.
    const expertOpinions = await Promise.all([
      callGptOss120b({ query: input.query }),
      callQwen3({ query: input.query }),
      callGptOss20b({ query: input.query }),
      callKimiK2({ query: input.query }),
    ]);

    // Step 2: Call the master prompt with the collected opinions, with a retry mechanism.
    let attempts = 0;
    const maxAttempts = 2;
    while (attempts < maxAttempts) {
      try {
        const { output } = await prompt({
          query: input.query,
          model_breakdown: expertOpinions,
        });

        if (!output) {
          throw new Error('The master model failed to produce an output.');
        }

        // Ensure the original model breakdown is part of the final output.
        return {
          ...output,
          model_breakdown: expertOpinions,
        };
      } catch (error: any) {
        attempts++;
        if (attempts >= maxAttempts || !error.message.includes('503')) {
          // If it's the last attempt or not a 503 error, rethrow.
          throw error;
        }
        console.warn(`Attempt ${attempts} failed with 503 error. Retrying in 2 seconds...`);
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds before retrying
      }
    }
    // This part should be unreachable if maxAttempts > 0
    throw new Error('Failed to process medical query after multiple attempts.');
  }
);

    