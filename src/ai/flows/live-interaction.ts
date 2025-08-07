
'use server';

/**
 * @fileOverview Handles live, multimodal interaction with the user.
 * 
 * - liveInteraction - A function that processes audio and video streams for real-time conversation.
 * - LiveInteractionInput - The input type for the liveInteraction function.
 * - LiveInteractionOutput - The return type for the liveInteraction function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { translateMessage } from './translate-message';

const LiveInteractionInputSchema = z.object({
    audioDataUri: z.string().describe("A chunk of audio data from the user's microphone as a data URI."),
    videoFrameDataUri: z.string().optional().describe("A single video frame from the user's camera."),
    fullTranscript: z.string().describe('The full transcript of the conversation so far.'),
    language: z.string().describe('The target language for the response.'),
});
export type LiveInteractionInput = z.infer<typeof LiveInteractionInputSchema>;


const LiveInteractionOutputSchema = z.object({
    response: z.string().describe("The AI's response to the user."),
});
export type LiveInteractionOutput = z.infer<typeof LiveInteractionOutputSchema>;


export async function liveInteraction(input: LiveInteractionInput): Promise<LiveInteractionOutput> {
    return liveInteractionFlow(input);
}


const prompt = ai.definePrompt({
    name: 'liveInteractionPrompt',
    input: { schema: LiveInteractionInputSchema },
    output: { schema: LiveInteractionOutputSchema },
    prompt: `You are a helpful and friendly AI assistant conducting a live conversation. You can hear the user and, if they have their camera on, you can also see them.

    Here is the context of the conversation so far:
    Full Transcript: {{{fullTranscript}}}
    
    The user is currently speaking to you. Here is their audio:
    User's Speech: {{media url=audioDataUri}}

    {{#if videoFrameDataUri}}
    They have also provided a video frame for visual context. Look at it carefully.
    Video Frame: {{media url=videoFrameDataUri}}
    {{/if}}

    Your task is to listen to the user, and if a video frame is available, analyze it for relevant visual information. Provide a helpful, concise, and conversational response. 
    
    If you see something relevant in the video frame (like a bruise they are pointing to), comment on it naturally. For example: "I can see the bruise on your arm, can you tell me what happened?".
    If no video is present, respond based on the audio and transcript alone.
    
    Keep your answers short and to the point, as this is a real-time conversation.
    `,
});


const liveInteractionFlow = ai.defineFlow(
  {
    name: 'liveInteractionFlow',
    inputSchema: LiveInteractionInputSchema,
    outputSchema: LiveInteractionOutputSchema,
  },
  async (input) => {
    let responseText: string;

    try {
      const { output } = await prompt(input);
      if (!output) {
        throw new Error('No output from prompt');
      }
      responseText = output.response;
    } catch (error) {
      console.error('Error in live interaction prompt:', error);
      responseText =
        "I'm sorry, I had trouble understanding. Could you please repeat that?";
    }

    // Translate the response if a different language is selected
    if (input.language && input.language !== 'en') {
      try {
        const translated = await translateMessage({
          text: responseText,
          targetLanguage: input.language,
        });
        return { response: translated.translatedText };
      } catch (translationError) {
        console.error('Translation failed:', translationError);
        // Fallback to English if translation fails
        return { response: responseText };
      }
    }

    return { response: responseText };
  }
);
