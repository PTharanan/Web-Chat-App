import { useEffect } from 'react';
import { useChatStore } from '../store/useChatStore';
import { useAuthStore } from '../store/useAuthStore';
import { ArrowLeftIcon, XIcon } from "lucide-react";

const ChatHeader = () => {

    const { selectedUser, setSelectedUser } = useChatStore()
    const { onlineUsers } = useAuthStore()
    const isOnline = onlineUsers.includes(selectedUser._id)

    useEffect(() => {
        const handleEsKey = (event) => {
            if (event.key === "Escape") {
                setSelectedUser(null);
            }
        }

        window.addEventListener("keydown", handleEsKey);

        return () => window.removeEventListener("keydown", handleEsKey)
    }, [setSelectedUser])

    return (
        <header className="flex shrink-0 justify-between items-center bg-slate-800/80 border-b border-slate-700/50 min-h-[72px] px-4 sm:px-6">
            <div className="flex items-center min-w-0 space-x-3">
                <button onClick={() => setSelectedUser(null)} className="-ml-1 grid size-10 shrink-0 place-items-center rounded-xl text-slate-300 hover:bg-slate-700/70 hover:text-white md:hidden" aria-label="Back to conversations">
                    <ArrowLeftIcon className="size-5" />
                </button>
                <div className={`avatar ${isOnline ? "online" : "offline"}`}>
                    <div className="size-11 rounded-full">
                        <img src={selectedUser.profilePic || "/avatar.png"} alt={selectedUser.username} />
                    </div>
                </div>

                <div className="min-w-0">
                    <h3 className="truncate text-slate-100 font-semibold">{selectedUser.username}</h3>
                    <p className="text-slate-400 text-sm">{isOnline ? "Online" : "Offline"}</p>
                </div>
            </div>

            <button onClick={() => setSelectedUser(null)} className="hidden md:grid size-10 place-items-center rounded-xl hover:bg-slate-700/70" aria-label="Close conversation">
                <XIcon className="w-5 h-5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer" />
            </button>
        </header>
    );
}

export default ChatHeader
