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
  prompt: `You are a highly-trained linguist with expertise in identifying languages from short audio clips. Your task is to analyze the provided audio data and identify the single, primary language being spoken.

Return your answer as a two-letter ISO 639-1 code.

Here are some examples of expected outputs:
- If you hear English, return "en".
- If you hear Spanish, return "es".
- If you hear Hindi, return "hi".
- If you hear Telugu, return "te".
- If you hear Urdu, return "ur".

Analyze the following audio carefully and provide only the two-letter code for the language you detect.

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
