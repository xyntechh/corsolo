import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Send,
  MoreVertical,
  MessageCircle,
  Circle,
  Clock3,
  CheckCheck,
  X,
} from "lucide-react";

import socket from "../socket/socket";
import { usePartnerChat } from "../context/PartnerChatContext";

const MAX_CHATS = 3;

function ChatPanel({ chat, message, onMessageChange, onSend, onEnd }) {
  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0D0D0D]">
      {/* Chat header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-3 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xs font-semibold">
            {chat.avatar}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{chat.name}</p>
            <p className="flex items-center gap-1 text-[11px] text-emerald-400">
              <Circle size={6} className="fill-current" />
              Active now
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            title="More options"
            aria-label={`More options for ${chat.name}`}
            className="rounded-md p-2 text-zinc-500 transition hover:bg-white/10 hover:text-white"
          >
            <MoreVertical size={17} />
          </button>

          <button
            type="button"
            onClick={() => onEnd(chat.id)}
            title="Close chat"
            aria-label={`Close chat with ${chat.name}`}
            className="rounded-md p-2 text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <X size={17} />
          </button>
        </div>
      </div>

      {/* User information */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/5 bg-white/[0.02] px-3 py-2">
        <span className="truncate text-[11px] text-zinc-500">
          ID: {chat.userId}
        </span>

        <span className="flex shrink-0 items-center gap-1 text-[11px] text-zinc-500">
          <Clock3 size={12} />
          {chat.time || "--:--"}
        </span>
      </div>

      {/* Messages */}
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-3">
        {chat.messages?.map((item) => {
          const isPartner = item.sender === "partner";

          return (
            <div
              key={item.id}
              className={`flex ${isPartner ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] break-words rounded-xl px-3 py-2 ${
                  isPartner
                    ? "rounded-br-sm bg-white text-black"
                    : "rounded-bl-sm bg-[#202020] text-zinc-200"
                }`}
              >
                <p className="whitespace-pre-wrap break-words text-sm">
                  {item.text}
                </p>

                <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-zinc-500">
                  {item.time}
                  {isPartner && <CheckCheck size={12} />}
                </div>
              </div>
            </div>
          );
        })}

        {(!chat.messages || chat.messages.length === 0) && (
          <div className="m-auto text-center text-xs text-zinc-600">
            No messages yet. Say hello!
          </div>
        )}
      </div>

      {/* Message composer */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSend(chat.id);
        }}
        className="flex shrink-0 items-center gap-2 border-t border-white/10 p-3"
      >
        <input
          value={message}
          onChange={(event) => onMessageChange(chat.id, event.target.value)}
          placeholder="Type a message..."
          aria-label={`Message ${chat.name}`}
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#171717] px-3 py-2.5 text-sm outline-none placeholder:text-zinc-600 focus:border-white/30"
        />

        <button
          type="submit"
          disabled={!message?.trim()}
          aria-label="Send message"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Send size={16} />
        </button>
      </form>
    </section>
  );
}

function EmptyChat() {
  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#0A0A0A] px-4 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/5">
        <MessageCircle size={21} className="text-zinc-500" />
      </div>

      <p className="text-sm font-medium text-zinc-400">Waiting for a chat</p>

      <p className="mt-1 text-xs text-zinc-600">
        New conversations will appear here
      </p>
    </div>
  );
}

export default function PartnerDashboard() {
  const {
    chats,
    selectedChatId,
    setSelectedChatId,
    selectedChat,
    operator,
    socketConnected,
    messageInputs,
    sendMessage,
    endChat,
    updateMessage,
  } = usePartnerChat();

  const [search, setSearch] = useState("");
  // Filter inbox conversations
  const filteredChats = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return chats;

    return chats.filter(
      (chat) =>
        chat.name?.toLowerCase().includes(query) ||
        chat.userId?.toString().toLowerCase().includes(query) ||
        chat.lastMessage?.toLowerCase().includes(query),
    );
  }, [chats, search]);

  return (
    <div className="flex h-full max-h-full min-h-0 w-full flex-col overflow-hidden bg-black text-white">
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Inbox sidebar */}
        <aside className="hidden w-[260px] shrink-0 flex-col border-r border-white/10 bg-[#0A0A0A] xl:flex">
          <div className="shrink-0 border-b border-white/10 p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">Inbox</h2>

              <span className="rounded-md bg-white/10 px-2 py-1 text-xs text-zinc-400">
                {chats.length}/{MAX_CHATS} active
              </span>
            </div>

            <div className="mb-3 flex items-center gap-2 text-xs">
              <span
                className={`h-2 w-2 rounded-full ${
                  socketConnected ? "bg-emerald-500" : "bg-red-500"
                }`}
              />

              <span className="text-zinc-400">
                {socketConnected ? "Connected" : "Disconnected"}
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#141414] px-3">
              <Search size={15} className="shrink-0 text-zinc-500" />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search conversations..."
                className="min-w-0 flex-1 bg-transparent py-2.5 text-xs outline-none placeholder:text-zinc-600"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {filteredChats.map((chat) => (
              <button
                type="button"
                key={chat.id}
                onClick={() => setSelectedChatId(chat.id)}
                className={`flex w-full items-center gap-3 border-b border-white/5 px-4 py-4 text-left transition hover:bg-white/[0.04] ${
                  selectedChat?.id === chat.id ? "bg-white/[0.06]" : ""
                }`}
              >
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-sm font-semibold">
                  {chat.avatar}

                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#0A0A0A] bg-emerald-400" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{chat.name}</p>

                    <span className="shrink-0 text-[10px] text-zinc-500">
                      {chat.time}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-xs text-zinc-500">
                    {chat.lastMessage}
                  </p>
                </div>

                {chat.unread > 0 && (
                  <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-black">
                    {chat.unread}
                  </span>
                )}
              </button>
            ))}

            {filteredChats.length === 0 && (
              <div className="p-6 text-center text-sm text-zinc-500">
                {chats.length
                  ? "No matching conversations"
                  : "No active conversations"}
              </div>
            )}
          </div>
        </aside>

        {/* Chat area */}
        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#050505] p-2 sm:p-3">
          {/* Mobile and tablet chat switcher */}
          <div className="mb-2 flex shrink-0 items-center gap-2 xl:hidden">
            <div className="flex min-w-0 flex-1 gap-2">
              {chats.map((chat, index) => (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => setSelectedChatId(chat.id)}
                  className={`min-w-0 flex-1 truncate rounded-lg border px-2 py-2 text-xs transition sm:text-sm ${
                    selectedChat?.id === chat.id
                      ? "border-white/30 bg-white text-black"
                      : "border-white/10 bg-[#111] text-zinc-400 hover:bg-white/10"
                  }`}
                  title={chat.name}
                >
                  <span className="sm:hidden">Chat {index + 1}</span>
                  <span className="hidden truncate sm:inline">{chat.name}</span>
                </button>
              ))}
            </div>

            {chats.length === 0 && (
              <span className="text-xs text-zinc-500">No active chats</span>
            )}
          </div>

          {/* Mobile: one chat at a time */}
          <div className="min-h-0 flex-1 overflow-hidden md:hidden">
            {selectedChat ? (
              <ChatPanel
                chat={selectedChat}
                message={messageInputs[selectedChat.id] || ""}
                onMessageChange={updateMessage}
                onSend={sendMessage}
                onEnd={endChat}
              />
            ) : (
              <EmptyChat />
            )}
          </div>

          {/* Tablet and desktop: split chat panels */}
          <div className="hidden min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-2 overflow-hidden md:grid 2xl:grid-cols-3 2xl:grid-rows-1 2xl:gap-3">
            {Array.from({ length: MAX_CHATS }).map((_, index) => {
              const chat = chats[index];

              return chat ? (
                <ChatPanel
                  key={chat.id}
                  chat={chat}
                  message={messageInputs[chat.id] || ""}
                  onMessageChange={updateMessage}
                  onSend={sendMessage}
                  onEnd={endChat}
                />
              ) : (
                <EmptyChat key={`empty-${index}`} />
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
