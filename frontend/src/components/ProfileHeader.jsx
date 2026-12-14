import { useState, useRef } from "react";
import { LogOutIcon, VolumeOffIcon, Volume2Icon, LoaderIcon } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

const mouseClickSound = new Audio("/sounds/mouse-click.mp3");

const ProfileHeader = () => {

  const { logout, authUser, updateProfile, isUpdateProfile } = useAuthStore();
  const { isSoundEnabled, toggleSound } = useChatStore();
  const [selectedImg, setSelectedImg] = useState(null);

  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onloadend = async () => {
      const base64Image = reader.result;
      setSelectedImg(base64Image);
      await updateProfile({ profilePic: base64Image });
    };
  };

  return (
    <div className="border-b border-slate-700/50 px-4 py-4 sm:p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* AVATAR */}
          <div className="avatar">
            <button
              className="size-12 sm:size-14 rounded-full overflow-hidden relative group ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-800"
              onClick={() => fileInputRef.current.click()}
              disabled={isUpdateProfile}
            >
              <img
                src={selectedImg || authUser.profilePic || "/avatar.png"}
                alt="User image"
                className="size-full object-cover"
              />
              {isUpdateProfile ? (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <LoaderIcon className="size-6 animate-spin text-white" />
                </div>
              ) :
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <span className="text-white text-xs">Change</span>
                </div>}
            </button>

            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleImageUpload}
              disabled={isUpdateProfile}
              className="hidden"
            />
          </div>

          {/* USERNAME & ONLINE TEXT */}
          <div className="min-w-0">
            <h3 className="text-slate-200 font-medium text-base max-w-[180px] truncate">
              {authUser.username}
            </h3>

            <p className="max-w-[180px] truncate text-slate-400 text-xs">{authUser.email}</p>
            
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex gap-1 items-center sm:gap-2">
          {/* LOGOUT BTN */}
          <button
            className="grid size-10 place-items-center rounded-xl text-slate-400 hover:bg-slate-700/70 hover:text-slate-200 transition-colors"
            onClick={logout}
          >
            <LogOutIcon className="size-5" />
          </button>

          {/* SOUND TOGGLE BTN */}
          <button
            className="grid size-10 place-items-center rounded-xl text-slate-400 hover:bg-slate-700/70 hover:text-slate-200 transition-colors"
            onClick={() => {
              // play click sound before toggling
              mouseClickSound.currentTime = 0; // reset to start
              mouseClickSound.play().catch((error) => console.log("Audio play failed:", error));
              toggleSound();
            }}
          >
            {isSoundEnabled ? (
              <Volume2Icon className="size-5" />
            ) : (
              <VolumeOffIcon className="size-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProfileHeader
