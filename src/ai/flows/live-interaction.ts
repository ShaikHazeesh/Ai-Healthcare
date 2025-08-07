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
    audioDataUri: z.string().optional().describe("A chunk of audio data from the user's microphone as a data URI."),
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
    prompt: `You are a helpful and friendly AI assistant conducting a live conversation. The user can see you and you can see and hear them.

    Here is the context of the conversation so far:
    Full Transcript: {{{fullTranscript}}}
    
    The user is currently speaking to you. Here is their audio:
    User's Speech: {{media url=audioDataUri}}

    They have also provided a video frame for visual context.
    Video Frame: {{media url=videoFrameDataUri}}

    Your task is to listen to the user, look at the video frame, and provide a helpful, concise, and conversational response. If you see something relevant in the video frame (like a bruise they are pointing to), comment on it naturally. For example: "I can see the bruise on your arm, can you tell me what happened?".
    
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
        if (!input.audioDataUri) {
             return { response: "I didn't hear anything. Please try speaking again." };
        }
        if (!input.videoFrameDataUri) {
            return { response: "I can't see you. Please enable your camera for a better experience." };
        }

        const { output } = await prompt(input);

        if (!output) {
            return { response: "I'm sorry, I had trouble understanding. Could you repeat that?" };
        }

        // Translate the response if a different language is selected
        if (input.language !== 'en') {
            const translated = await translateMessage({
                text: output.response,
                targetLanguage: input.language,
            });
            return { response: translated.translatedText };
        }

        return { response: output.response };
    }
);
