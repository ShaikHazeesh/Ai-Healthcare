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
    prompt: `You are a medical reasoning expert system that orchestrates multiple AI models.
You will receive a user's medical question.
Your task is to act as if you have performed the following steps:
1. Retrieval-Augmented Generation (RAG): Retrieved relevant medical documents (You will have to make up what these documents might contain based on the user's query).
2. Multi-Model Invocation: Sent the query and retrieved context to 5 different large language models (GPT-OSS 120B, Qwen 3 32B, Mistral 7B Instruct, Mixtral 8x7B MoE, Kimi K2).
3. Ensembling & Scoring: Aggregated the outputs, performed a majority vote, and calculated confidence and F1 scores.

Based on this simulated process, generate a comprehensive JSON response.

User Question:
"{{{query}}}"

Generate a realistic JSON output that reflects the simulated process. The explanation should reference the "retrieved" documents you made up. The final answer should be a synthesis of the "partial answers" from the different models. Provide varied confidence scores and partial answers for the model breakdown.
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
