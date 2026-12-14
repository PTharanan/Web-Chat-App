import UsersLoadingSkeleton from "./UsersLoadingSkeleton.jsx";
import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";

const ContactList = () => {
  const { getAllContacts, allContacts, isUsersLoading, setSelectedUser } = useChatStore();
  const { onlineUsers } = useAuthStore();

  useEffect(() => {
    getAllContacts();
  }, [getAllContacts]);

  if (isUsersLoading) return <UsersLoadingSkeleton />;

  return (
    <>
      {allContacts.map((contact) => (
        <div
          key={contact._id}
          className="group flex min-h-[72px] items-center rounded-2xl border border-transparent bg-slate-800/35 px-3 py-2 cursor-pointer transition-all hover:border-cyan-400/20 hover:bg-cyan-500/10 active:scale-[0.99]"
          onClick={() => setSelectedUser(contact)}
        >
          <div className="flex items-center gap-3">
            <div className={`avatar ${onlineUsers.includes(contact._id) ? "online" : "offline"}`}>
              <div className="size-12 rounded-full">
                <img src={contact.profilePic || "/avatar.png"} />
              </div>
            </div>
            <div className="min-w-0">
              <h4 className="text-slate-100 font-medium truncate">{contact.username}</h4>
              <p className="mt-0.5 text-xs text-slate-500">{onlineUsers.includes(contact._id) ? "Active now" : "Start a conversation"}</p>
            </div>
          </div>
        </div>
      ))}
    </>
  );

}

export default ContactList
