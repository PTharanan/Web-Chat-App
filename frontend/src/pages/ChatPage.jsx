import { useChatStore } from "../store/useChatStore.js"
import BorderAnimatedContainer from "../components/BorderAnimatedContainer";
import ProfileHeader from "../components/ProfileHeader";
import ActiveTabSwitch from "../components/ActiveTabSwitch";
import ChatsList from "../components/ChatsList";
import ContactList from "../components/ContactList";
import ChatContainer from "../components/ChatContainer";
import NoConversationPlaceholder from "../components/NoConversationPlaceholder";

function ChatPage() {
  const { activeTab, selectedUser } = useChatStore();

  return (
    <div className="relative w-full max-w-6xl h-[100dvh] sm:h-[calc(100dvh-2rem)]">
      <BorderAnimatedContainer className="h-full">
        {/* LEFT SIDE */}
        <aside className={`w-full shrink-0 bg-slate-800/80 backdrop-blur-xl flex flex-col md:w-80 ${selectedUser ? "hidden md:flex" : "flex"}`}>
          <ProfileHeader />
          <ActiveTabSwitch />

          <div className="flex-1 overflow-y-auto overscroll-contain px-3 pb-4 pt-2 space-y-2 sm:p-4">
            {activeTab === "chats" ? <ChatsList /> : <ContactList />}
          </div>
        </aside>

        {/* RIGHT SIDE */}
        <main className={`min-w-0 flex-1 flex flex-col bg-slate-900/70 backdrop-blur-xl ${selectedUser ? "flex" : "hidden md:flex"}`}>
          {selectedUser ? <ChatContainer /> : <NoConversationPlaceholder />}
        </main>
      </BorderAnimatedContainer>
    </div>
  );
}

export default ChatPage
