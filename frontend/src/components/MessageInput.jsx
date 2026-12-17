import { useRef, useState } from "react";
import useKeyboardSound from "../hooks/useKeyboardSound";
import { useChatStore } from "../store/useChatStore";
import toast from "react-hot-toast";
import { ImageIcon, LoaderIcon, SendIcon, XIcon } from "lucide-react";


const MessageInput = () => {

  const { playRandomKeyStrokeSound } = useKeyboardSound();
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const { sendMessage, isSoundEnabled, isSendingMessage } = useChatStore()

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (!text.trim() && !imagePreview) {
      return;
    }
    if (isSoundEnabled) {
      playRandomKeyStrokeSound()
    }
    sendMessage({
      text: text.trim(),
      image: imagePreview
    })
    setText("")
    setImagePreview("")
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Please select a JPEG, PNG, or WebP image");
      return;
    }
    if (file.size >= 15 * 1024 * 1024) {
      toast.error("Image must be smaller than 15 MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="shrink-0 border-t border-slate-700/50 bg-slate-900/80 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4">
      {imagePreview && (
        <div className="max-w-3xl mx-auto mb-3 flex items-center">
          <div className="relative">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-20 h-20 object-cover rounded-lg border border-slate-700"
            />
            <button
              onClick={removeImage}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-slate-200 hover:bg-slate-700"
              type="button"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto flex items-center gap-2 sm:gap-4">
        <input
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            isSoundEnabled && playRandomKeyStrokeSound();
          }}
          className="min-w-0 flex-1 bg-slate-800/70 border border-slate-700/50 rounded-2xl py-3 px-4 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/70"
          placeholder="Type your message..."
        />

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          ref={fileInputRef}
          onChange={handleImageChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`grid size-11 shrink-0 place-items-center bg-slate-800/70 text-slate-400 hover:text-slate-200 rounded-2xl transition-colors ${imagePreview ? "text-cyan-500" : ""
            }`}
        >
          <ImageIcon className="w-5 h-5" />
        </button>
        <button
          type="submit"
          disabled={isSendingMessage || (!text.trim() && !imagePreview)}
          className="grid size-11 shrink-0 place-items-center bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-2xl font-medium shadow-lg shadow-cyan-500/20 hover:from-cyan-600 hover:to-cyan-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSendingMessage
            ? <LoaderIcon className="w-5 h-5 animate-spin" />
            : <SendIcon className="w-5 h-5" />}
        </button>
      </form>
    </div>
  );
}

export default MessageInput
