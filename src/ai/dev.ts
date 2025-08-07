import { config } from 'dotenv';
config();

import '@/ai/flows/detect-urgency.ts';
import '@/ai/flows/extract-prescription-data.ts';
import '@/ai/flows/health-report-card.ts';
import '@/ai/flows/interpret-scan.ts';
import '@/ai/flows/translate-message.ts';
import '@/ai/flows/process-medical-query.ts';
import '@/ai/flows/compare-models.ts';
import '@/ai/flows/live-interaction.ts';
import '@/ai/flows/generate-audio.ts';
import '@/ai/flows/detect-language.ts';
