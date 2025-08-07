'use server';

/**
 * @fileOverview Detects the language from a given audio input.
 *
 * - detectLanguage - A function that detects the language from an audio data URI.
 * - DetectLanguageInput - The input type for the detectLanguage function.
 * - DetectLanguageOutput - The return type for the detectLanguage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DetectLanguageInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "Audio data as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectLanguageInput = z.infer<typeof DetectLanguageInputSchema>;

const DetectLanguageOutputSchema = z.object({
  languageCode: z
    .string()
    .describe(
      'The detected language code (e.g., "en", "es", "hi", "te", "ur").'
    ),
});
export type DetectLanguageOutput = z.infer<typeof DetectLanguageOutputSchema>;

export async function detectLanguage(
  input: DetectLanguageInput
): Promise<DetectLanguageOutput> {
  return detectLanguageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectLanguagePrompt',
  input: { schema: DetectLanguageInputSchema },
  output: { schema: DetectLanguageOutputSchema },
  prompt: `You are an expert linguist. Analyze the provided audio data and identify the primary language being spoken.
  
  Return the two-letter ISO 639-1 code for the detected language. For example, if you hear English, return "en". If you hear Telugu, return "te". If you hear Hindi, return "hi". If you hear Urdu, return "ur".

  Audio data: {{media url=audioDataUri}}`,
});

const detectLanguageFlow = ai.defineFlow(
  {
    name: 'detectLanguageFlow',
    inputSchema: DetectLanguageInputSchema,
    outputSchema: DetectLanguageOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
