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
  query: z.string().describe('The user\'s medical query.'),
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
    .describe('A brief explanation of the reasoning, based on retrieved context.'),
  model_breakdown: z
    .array(ModelBreakdownSchema)
    .describe('A breakdown of each model\'s individual response.'),
});

export type ProcessMedicalQueryOutput = z.infer<
  typeof ProcessMedicalQueryOutputSchema
>;

export async function processMedicalQuery(
  input: ProcessMedicalQueryInput
): Promise<ProcessMedicalQueryOutput> {
  return processMedicalQueryFlow(input);
}

const prompt = ai.definePrompt({
    name: 'processMedicalQueryPrompt',
    input: { schema: ProcessMedicalQueryInputSchema },
    output: { schema: ProcessMedicalQueryOutputSchema },
    prompt: `You are a master medical reasoning expert system (simulating Kimi K2).
Your task is to orchestrate a response to a user's medical question by simulating a multi-step AI process.

Here is the user's question:
"{{{query}}}"

Simulate the following process:

1.  **Retrieval-Augmented Generation (RAG):**
    *   You have performed a vector search on a medical knowledge base.
    *   Make up 3-5 relevant "context chunks" that would be retrieved for the user's query.

2.  **Concurrent Model Invocation:**
    *   You have sent the user's query and the RAG context to four different large language models:
        1.  GPT-OSS 120B
        2.  Qwen 3 32B
        3.  Mistral 7B Instruct
        4.  Mixtral 8x7B MoE
    *   Generate a realistic "partial_answer" and "confidence" score for each of these four models. The answers should be varied but related.

3.  **Web Search Integration:**
    *   You have performed a web search for the latest information on the topic.
    *   Briefly mention 1-2 key findings from this simulated web search in your final explanation.

4.  **Master Integration & Final Response:**
    *   As the master model (Kimi K2), synthesize the information from the RAG context, the web search, and the four partial answers.
    *   Generate the final, consolidated "answer".
    *   Provide an overall "confidence" percentage and an estimated "f1_score".
    *   Write a comprehensive "explanation" that summarizes the reasoning, referencing the simulated RAG context and web search findings.
    *   Package everything into the required JSON format, including the "model_breakdown" array.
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
