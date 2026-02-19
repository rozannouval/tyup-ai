export type AIModel = {
  id: string;
  name: string;
  provider: "groq" | "google";
  description: string;
};

export const AI_MODELS: AIModel[] = [
  {
    id: "gemini-2.0-flash",
    name: "Gemini 2.0 Flash",
    provider: "google",
    description: "Cepat & multimodal — teks, gambar, kode",
  },
  {
    id: "gemini-2.0-flash-lite",
    name: "Gemini 2.0 Flash Lite",
    provider: "google",
    description: "Ringan & hemat — respon super cepat",
  },
  {
    id: "gemini-1.5-flash",
    name: "Gemini 1.5 Flash",
    provider: "google",
    description: "Stabil & efisien — cocok untuk tugas umum",
  },
  {
    id: "llama-3.3-70b-versatile",
    name: "Grok Llama 3.3 70B",
    provider: "groq",
    description: "Cepat & cerdas — percakapan umum via Groq",
  },
  {
    id: "deepseek-r1-distill-llama-70b",
    name: "Grok DeepSeek R1 70B",
    provider: "groq",
    description: "Reasoning mendalam — analisis & pemecahan masalah",
  },
  {
    id: "qwen-qwq-32b",
    name: "Grok Qwen QWQ 32B",
    provider: "groq",
    description: "Reasoning & matematika — logika kuat",
  },
];

export const DEFAULT_MODEL = AI_MODELS[0];

export function getModelById(id: string): AIModel | undefined {
  return AI_MODELS.find((m) => m.id === id);
}
