"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Search,
  MessageSquare,
  Pin,
  Share2,
  Trash2,
  MoreHorizontal,
  Clock,
  ChevronLeft,
} from "lucide-react";
import { useChatStore } from "@/store/chat-store";
import { formatDate } from "@/lib/utils";

interface Conversation {
  id: string;
  title: string;
  pinned: boolean;
  model: string;
  updatedAt: string;
}

interface ConversationSidebarProps {
  open: boolean;
  onClose: () => void;
}

export function ConversationSidebar({ open, onClose }: ConversationSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const storeConversations = useChatStore((s) => s.conversations);

  const conversations: Conversation[] = storeConversations.map((c) => ({
    id: c.id,
    title: c.title,
    pinned: c.pinned,
    model: c.model,
    updatedAt: c.updatedAt.toString(),
  }));

  const isLoading = storeConversations.length === 0;

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedConversations = filteredConversations.filter((c) => c.pinned);
  const recentConversations = filteredConversations.filter((c) => !c.pinned);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-20 lg:hidden"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed left-0 top-0 bottom-0 z-30 w-80 bg-gray-950 border-r border-white/10 flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-white">History</h2>
                <button
                  onClick={onClose}
                  className="text-gray-500 hover:text-white transition-colors lg:hidden"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 text-sm"
                />
              </div>
            </div>

            {/* New Chat Button */}
            <div className="p-3 border-b border-white/10">
              <Button className="w-full" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                New Chat
              </Button>
            </div>

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto p-2">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                  {searchQuery ? (
                    <p className="text-sm text-gray-500">No conversations found</p>
                  ) : (
                    <>
                      <p className="text-sm text-gray-500 mb-1">No conversations yet</p>
                      <p className="text-xs text-gray-600">
                        Start a chat to see your history here
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <>
                  {/* Pinned */}
                  {pinnedConversations.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs font-medium text-gray-500 px-3 mb-1 uppercase tracking-wider">
                        Pinned
                      </p>
                      {pinnedConversations.map((conv) => (
                        <ConversationItem key={conv.id} conversation={conv} />
                      ))}
                    </div>
                  )}

                  {/* Recent */}
                  <div>
                    <p className="text-xs font-medium text-gray-500 px-3 mb-1 uppercase tracking-wider">
                      Recent
                    </p>
                    {recentConversations.map((conv) => (
                      <ConversationItem key={conv.id} conversation={conv} />
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function ConversationItem({ conversation }: { conversation: Conversation }) {
  const [showActions, setShowActions] = useState(false);

  return (
    <div
      className="group relative flex items-center px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <MessageSquare className="w-4 h-4 text-gray-500 mr-3 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-300 truncate">{conversation.title}</p>
        <div className="flex items-center space-x-2 mt-0.5">
          <Clock className="w-3 h-3 text-gray-600" />
          <span className="text-xs text-gray-600">
            {formatDate(new Date(conversation.updatedAt))}
          </span>
        </div>
      </div>

      <AnimatePresence>
        {showActions && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute right-2 flex items-center space-x-1 bg-gray-900 rounded-lg border border-white/10 p-1"
          >
            <button className="p-1 text-gray-500 hover:text-white transition-colors" title="Pin">
              <Pin className="w-3.5 h-3.5" />
            </button>
            <button className="p-1 text-gray-500 hover:text-white transition-colors" title="Share">
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <button className="p-1 text-gray-500 hover:text-red-400 transition-colors" title="Delete">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
