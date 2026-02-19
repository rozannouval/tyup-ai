"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ProfileDialog } from "@/components/profile-dialog";
import {
  MessageSquarePlus,
  Trash2,
  Settings,
} from "lucide-react";

interface ChatItem {
  id: string;
  title: string;
  updatedAt: string;
}

export interface SidebarProps {
  chats: ChatItem[];
  activeChatId: string | null;
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}

function SidebarContent({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onOpenProfile,
  onCloseSheet,
}: Omit<SidebarProps, "mobileOpen" | "onMobileOpenChange"> & {
  onOpenProfile: () => void;
  onCloseSheet?: () => void;
}) {
  const { user } = useUser();
  const [hoveredChat, setHoveredChat] = useState<string | null>(null);

  const handleSelectChat = (chatId: string) => {
    onSelectChat(chatId);
    onCloseSheet?.();
  };

  const handleNewChat = () => {
    onNewChat();
    onCloseSheet?.();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <span className="text-base font-semibold tracking-tight">
          Tyup<span className="text-emerald-500">.AI</span>
        </span>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handleNewChat}
            >
              <MessageSquarePlus className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Chat Baru</TooltipContent>
        </Tooltip>
      </div>

      <Separator className="bg-zinc-800" />

      {/* Chat List */}
      <ScrollArea className="flex-1 px-2 py-2">
        {chats.length === 0 ? (
          <p className="px-3 py-8 text-center text-xs text-muted-foreground">
            Belum ada riwayat chat
          </p>
        ) : (
          <div className="space-y-0.5">
            {chats.map((chat) => (
              <div
                key={chat.id}
                onMouseEnter={() => setHoveredChat(chat.id)}
                onMouseLeave={() => setHoveredChat(null)}
                className={`group flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm cursor-pointer transition-colors ${
                  activeChatId === chat.id
                    ? "bg-zinc-800 text-foreground"
                    : "text-muted-foreground hover:bg-zinc-800/60 hover:text-foreground"
                }`}
                onClick={() => handleSelectChat(chat.id)}
              >
                <span className="flex-1 truncate">{chat.title}</span>
                {hoveredChat === chat.id && (
                  <button
                    className="shrink-0 rounded p-1 text-muted-foreground hover:text-red-400 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(chat.id);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Footer */}
      {user && (
        <>
          <Separator className="bg-zinc-800" />
          <div className="p-3">
            <button
              onClick={onOpenProfile}
              className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-zinc-800/60 transition-colors"
            >
              {user.imageUrl ? (
                <img
                  src={user.imageUrl}
                  alt="Avatar"
                  className="h-8 w-8 rounded-full ring-2 ring-zinc-700"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-medium ring-2 ring-zinc-700">
                  {(user.firstName || "U")[0]}
                </div>
              )}
              <span className="flex-1 truncate text-left text-foreground/80">
                {user.fullName || user.firstName || "Pengguna"}
              </span>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function Sidebar(props: SidebarProps) {
  const { mobileOpen, onMobileOpenChange, ...contentProps } = props;
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const { isSignedIn } = useUser();

  useEffect(() => {
    if (isSignedIn) {
      fetch("/api/user/profile")
        .then((r) => r.json())
        .then(setProfile)
        .catch(() => {});
    }
  }, [isSignedIn]);

  const handleProfileUpdate = (displayName: string) => {
    setProfile((prev: any) => (prev ? { ...prev, displayName } : prev));
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex h-screen w-[280px] shrink-0 flex-col border-r border-zinc-800 bg-zinc-950">
        <SidebarContent
          {...contentProps}
          onOpenProfile={() => setProfileOpen(true)}
        />
      </aside>

      {/* Mobile Sheet (controlled from parent) */}
      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent
          side="left"
          className="w-[300px] p-0 bg-zinc-950 border-zinc-800"
          showCloseButton={false}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Menu Navigasi</SheetTitle>
          </SheetHeader>
          <SidebarContent
            {...contentProps}
            onOpenProfile={() => {
              onMobileOpenChange(false);
              setTimeout(() => setProfileOpen(true), 200);
            }}
            onCloseSheet={() => onMobileOpenChange(false)}
          />
        </SheetContent>
      </Sheet>

      <ProfileDialog
        open={profileOpen}
        onOpenChange={setProfileOpen}
        profile={profile}
        onUpdate={handleProfileUpdate}
      />
    </>
  );
}
