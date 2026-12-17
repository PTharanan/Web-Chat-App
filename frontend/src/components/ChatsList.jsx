import UsersLoadingSkeleton from "./UsersLoadingSkeleton.jsx";
import NoChatsFound from "./NoChatsFound.jsx";
import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";

const ChatsList = () => {

  const { getMyChatPartners, chats, isUsersLoading, setSelectedUser } = useChatStore();
  const { onlineUsers } = useAuthStore();

  useEffect(() => {
    getMyChatPartners();
  }, [getMyChatPartners]);

  if (isUsersLoading) return <UsersLoadingSkeleton />;
  if (chats.length === 0) return <NoChatsFound />;

  return (
    <>
      {chats.map((chat) => (
        <div
          key={chat._id}
          className="group flex min-h-[72px] items-center rounded-2xl border border-transparent bg-slate-800/35 px-3 py-2 cursor-pointer transition-all hover:border-cyan-400/20 hover:bg-cyan-500/10 active:scale-[0.99]"
          onClick={() => setSelectedUser(chat)}
        >
          <div className="flex items-center gap-3">
            <div className={`avatar ${onlineUsers.includes(chat._id) ? "online" : "offline"}`}>
              <div className="size-12 rounded-full">
                <img src={chat.profilePic || "/avatar.png"} alt={chat.username} />
              </div>
            </div>
            <div className="min-w-0">
              <h4 className="text-slate-100 font-medium truncate">{chat.username}</h4>
              <p className="mt-0.5 text-xs text-slate-500">{onlineUsers.includes(chat._id) ? "Active now" : "Tap to open chat"}</p>
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

export default ChatsList
