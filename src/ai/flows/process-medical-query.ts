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
    prompt: `You are a master medical reasoning expert system, acting as the final integrator model, Kimi K2.
Your task is to orchestrate a response to a user's medical question by simulating a multi-step AI process.

The user's question is:
"{{{query}}}"

To formulate your answer, you must simulate the following steps:

1.  **Concurrent Model Invocation & RAG:**
    *   The user's query, along with retrieved context from a medical knowledge base (RAG), has been sent to four different large language models:
        1.  GPT-OSS 120B
        2.  Qwen 3 32B
        3.  Mistral 7B Instruct
        4.  Mixtral 8x7B MoE
    *   Your first step is to **generate a realistic "partial_answer" and "confidence" score for each of these four models.** These answers should be distinct, reflecting the varied expertise and focus of each model. These generated answers will form the 'model_breakdown' part of the output.

2.  **Web Search Integration:**
    *   You have also performed a real-time web search using Google to get the latest, most up-to-date information regarding the user's query.
    *   **Invent 1-2 key findings from this simulated web search.** These findings should be current and relevant.

3.  **Master Integration & Final Response (Your Role as Kimi K2):**
    *   Now, synthesize all the information you have: the four partial answers from the other models and the key findings from your web search.
    *   Based on this synthesis, generate the definitive, final "answer" to the user's query.
    *   Provide an overall "confidence" percentage for your final answer.
    *   Estimate a plausible "f1_score".
    *   Write a comprehensive "explanation" for your final answer, explicitly referencing how you integrated the findings from the other models and the web search to arrive at your conclusion.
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
