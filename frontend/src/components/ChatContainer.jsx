import { useChatStore } from '../store/useChatStore.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { useEffect, useRef } from 'react';
import { LoaderIcon } from 'lucide-react';
import ChatHeader from './ChatHeader.jsx';
import NoChatHistoryPlaceholder from './NoChatHistoryPlaceholder.jsx';
import MessageInput from './MessageInput.jsx';
import MessagesLoadingSkeleton from './MessagesLoadingSkeleton.jsx';

const ChatContainer = () => {

  const { getMessagesBuUserId, messages, selectedUser, isMessagesLoading, subscribeToMessages, unsubscribeFromMessages } = useChatStore()
  const { authUser } = useAuthStore()
  const messageEndRef = useRef(null)

  useEffect(() => {
    getMessagesBuUserId(selectedUser._id)
    subscribeToMessages()

    return () => {
      unsubscribeFromMessages()
    }
  }, [getMessagesBuUserId, selectedUser, subscribeToMessages, unsubscribeFromMessages])

  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  return (
    <>
      <ChatHeader />
      <div className="flex-1 px-6 overflow-y-auto py-8">
        {messages.length > 0 && !isMessagesLoading ? (
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => {
              const isOwnMessage = String(msg.senderId) === String(authUser.id);
              return (
                <div
                  key={msg._id}
                  className={`chat ${isOwnMessage ? "chat-end" : "chat-start"}`}
                >
                  <div
                    className={`chat-bubble relative ${isOwnMessage
                      ? "bg-cyan-600 text-white"
                      : "bg-slate-800 text-slate-200"
                      }`}
                  >
                    {msg.image && (
                      <div className="relative">
                        <img src={msg.image} alt="Shared" className="rounded-lg h-48 object-cover" />
                        {msg.isOptimistic && (
                          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/40">
                            <LoaderIcon className="size-6 animate-spin text-white" />
                          </div>
                        )}
                      </div>
                    )}
                    {msg.text && <p className="mt-2">{msg.text}</p>}
                    <p className="text-xs mt-1 opacity-75 flex items-center gap-1">
                      {new Date(msg.createdAt).toLocaleTimeString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
            {/* 👇 scroll target */}
            <div ref={messageEndRef} />
          </div>
        ) : isMessagesLoading ? (
          <MessagesLoadingSkeleton />
        ) : (
          <NoChatHistoryPlaceholder name={selectedUser.username} />
        )}
      </div>

      <MessageInput />
    </>
  );
}

export default ChatContainer
