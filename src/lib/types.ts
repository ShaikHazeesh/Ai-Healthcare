import { ProcessMedicalQueryOutput } from "@/ai/flows/process-medical-query";

export type Message = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  image?: string;
  analysis?: ProcessMedicalQueryOutput;
};

export type Chat = {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
};
