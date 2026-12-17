import { useChatStore } from "../store/useChatStore";

const ActiveTabSwitch = () => {

  const { activeTab, setActiveTab } = useChatStore();

  return (
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-900/50 p-1.5 mx-3 mt-3 sm:m-3">
      <button
        onClick={() => setActiveTab("chats")}
        className={`min-h-10 rounded-lg text-sm font-medium transition-colors ${activeTab === "chats" ? "bg-cyan-500/20 text-cyan-300 shadow-sm" : "text-slate-400 hover:bg-slate-700/50 hover:text-slate-200"
          }`}
      >
        Chats
      </button>

      <button
        onClick={() => setActiveTab("contacts")}
        className={`min-h-10 rounded-lg text-sm font-medium transition-colors ${activeTab === "contacts" ? "bg-cyan-500/20 text-cyan-300 shadow-sm" : "text-slate-400 hover:bg-slate-700/50 hover:text-slate-200"
          }`}
      >
        Contacts
      </button>
    </div>
  );
}

export default ActiveTabSwitch
