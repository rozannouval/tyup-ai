"use client";

import { AI_MODELS, type AIModel } from "@/lib/models";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronDown, Cpu } from "lucide-react";

interface ModelSelectorProps {
  selectedModel: AIModel;
  onSelect: (model: AIModel) => void;
}

// Short names for mobile display
function getShortName(name: string): string {
  if (name.includes("Flash Lite")) return "Flash Lite";
  if (name.includes("Flash")) return "Flash";
  if (name.includes("Llama")) return "Llama 70B";
  if (name.includes("DeepSeek")) return "DeepSeek";
  if (name.includes("Qwen")) return "Qwen";
  return name;
}

export function ModelSelector({ selectedModel, onSelect }: ModelSelectorProps) {
  const geminiModels = AI_MODELS.filter((m) => m.provider === "google");
  const groqModels = AI_MODELS.filter((m) => m.provider === "groq");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-9 gap-1.5 px-2.5 sm:px-3 text-sm font-medium text-foreground/80 hover:text-foreground"
        >
          <Cpu className="h-4 w-4 shrink-0" />
          <span className="sm:hidden truncate max-w-[100px]">
            {getShortName(selectedModel.name)}
          </span>
          <span className="hidden sm:inline">{selectedModel.name}</span>
          <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Gemini (Google AI)
        </DropdownMenuLabel>
        {geminiModels.map((model) => (
          <DropdownMenuItem
            key={model.id}
            onClick={() => onSelect(model)}
            className="flex flex-col items-start gap-0.5 py-2.5"
          >
            <span
              className={`text-sm font-medium ${selectedModel.id === model.id ? "text-emerald-400" : ""}`}
            >
              {model.name}
            </span>
            <span className="text-xs text-muted-foreground">
              {model.description}
            </span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Groq Cloud
        </DropdownMenuLabel>
        {groqModels.map((model) => (
          <DropdownMenuItem
            key={model.id}
            onClick={() => onSelect(model)}
            className="flex flex-col items-start gap-0.5 py-2.5"
          >
            <span
              className={`text-sm font-medium ${selectedModel.id === model.id ? "text-emerald-400" : ""}`}
            >
              {model.name}
            </span>
            <span className="text-xs text-muted-foreground">
              {model.description}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
