export const WORKSPACE_DOCK_BOTTOM_OFFSET =
  "calc(env(safe-area-inset-bottom) + 1rem)";
export const WORKSPACE_CHAT_CLOSE_OFFSET = "calc(-3.5rem - 0.75rem)";
export const WORKSPACE_DOCK_CLOSE_STATE_CLASS =
  "border-primary/40 bg-primary/16 text-primary hover:bg-primary/22";

export const WORKSPACE_EXTERNAL_CHAT_CLOSE_CLASS = `absolute backdrop-blur-3xl z-[60] flex h-14 w-14 shrink-0 items-center justify-center rounded-full border p-0 shadow-[0_18px_45px_rgba(0,0,0,0.28)] backdrop-blur-3xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${WORKSPACE_DOCK_CLOSE_STATE_CLASS}`;

export const WORKSPACE_EXTERNAL_CHAT_CLOSE_UI = {
  base: "flex h-14 w-14 items-center justify-center rounded-full p-0",
  leadingIcon: "size-6"
} as const;
