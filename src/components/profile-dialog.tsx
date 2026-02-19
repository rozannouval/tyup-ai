"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { LogOut, Check } from "lucide-react";
import { useClerk } from "@clerk/nextjs";

interface ProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: {
    username: string;
    displayName: string | null;
    email: string;
    imageUrl: string | null;
    provider: string;
  } | null;
  onUpdate: (displayName: string) => void;
}

export function ProfileDialog({
  open,
  onOpenChange,
  profile,
  onUpdate,
}: ProfileDialogProps) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const { signOut } = useClerk();

  // Sync name state when profile prop loads or changes
  useEffect(() => {
    if (profile?.displayName) {
      setName(profile.displayName);
    }
  }, [profile?.displayName]);

  // Reset saved state when dialog opens
  useEffect(() => {
    if (open) {
      setSaved(false);
    }
  }, [open]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: name }),
      });
      if (res.ok) {
        onUpdate(name);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    signOut({ redirectUrl: "/" });
  };

  if (!profile) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-zinc-900 border-zinc-800">
        <DialogHeader>
          <DialogTitle>Profil</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-4">
            {profile.imageUrl ? (
              <img
                src={profile.imageUrl}
                alt="Avatar"
                className="h-14 w-14 rounded-full ring-2 ring-zinc-700"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500 text-lg font-semibold ring-2 ring-zinc-700">
                {(profile.username || "U")[0].toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate text-foreground">
                {profile.username}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {profile.email}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                via {profile.provider}
              </p>
            </div>
          </div>
          <Separator className="bg-zinc-800" />
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="displayName">
              Nama Tampilan
            </label>
            <Input
              id="displayName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masukkan nama Anda"
              className="bg-zinc-800 border-zinc-700 focus-visible:ring-emerald-500/30"
            />
          </div>
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
              onClick={handleSignOut}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Keluar
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !name.trim()}
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[90px]"
            >
              {saved ? (
                <>
                  <Check className="mr-1.5 h-4 w-4" />
                  Tersimpan
                </>
              ) : saving ? (
                "Menyimpan..."
              ) : (
                "Simpan"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
