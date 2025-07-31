'use server';

/**
 * @fileOverview Detects urgency in voice input and returns a boolean value.
 *
 * - detectUrgency - A function that detects urgency in voice input.
 * - DetectUrgencyInput - The input type for the detectUrgency function.
 * - DetectUrgencyOutput - The return type for the detectUrgency function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectUrgencyInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "Audio data as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectUrgencyInput = z.infer<typeof DetectUrgencyInputSchema>;

const DetectUrgencyOutputSchema = z.object({
  isUrgent: z.boolean().describe('Whether urgency is detected in the voice input.'),
});
export type DetectUrgencyOutput = z.infer<typeof DetectUrgencyOutputSchema>;

export async function detectUrgency(input: DetectUrgencyInput): Promise<DetectUrgencyOutput> {
  return detectUrgencyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectUrgencyPrompt',
  input: {schema: DetectUrgencyInputSchema},
  output: {schema: DetectUrgencyOutputSchema},
  prompt: `You are an AI assistant designed to detect urgency in a user's voice.

  Analyze the provided audio data and determine if the user is speaking with urgency, indicating a potential need for immediate assistance.

  Consider factors such as tone, pace, and expressed emotion in the audio.

  Return 'true' if urgency is detected, and 'false' otherwise.

  Audio data: {{media url=audioDataUri}}`,
});

const detectUrgencyFlow = ai.defineFlow(
  {
    name: 'detectUrgencyFlow',
    inputSchema: DetectUrgencyInputSchema,
    outputSchema: DetectUrgencyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
