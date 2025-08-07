import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [
    googleAI({
      location: 'us-central1',
      project: 'mri-scans-468306',
    }),
  ],
  model: 'googleai/gemini-2.0-flash',
});
