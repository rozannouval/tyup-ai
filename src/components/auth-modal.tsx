"use client";

import { SignIn } from "@clerk/nextjs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border-zinc-800 bg-transparent">
        <DialogHeader className="sr-only">
          <DialogTitle>Masuk ke Tyup.AI</DialogTitle>
          <DialogDescription>
            Masuk menggunakan akun Google atau GitHub untuk melanjutkan
          </DialogDescription>
        </DialogHeader>
        <SignIn
          routing="hash"
          appearance={{
            elements: {
              rootBox: "w-full",
              cardBox: "w-full shadow-none",
              card: "w-full bg-zinc-900 border-0 shadow-none",
              headerTitle: "text-foreground",
              headerSubtitle: "text-muted-foreground",
              socialButtonsBlockButton:
                "bg-zinc-800 border-zinc-700 text-foreground hover:bg-zinc-700",
              formFieldLabel: "text-foreground",
              formFieldInput:
                "bg-zinc-800 border-zinc-700 text-foreground",
              footerActionLink: "text-emerald-400 hover:text-emerald-300",
              dividerLine: "bg-zinc-700",
              dividerText: "text-muted-foreground",
              footer: "hidden",
            },
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
