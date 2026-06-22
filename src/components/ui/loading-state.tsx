import { Bot } from "lucide-react";

interface LoadingStateProps {
  message?: string;
  fullScreen?: boolean;
}

export function LoadingState({
  message = "Loading...",
  fullScreen = false,
}: LoadingStateProps) {
  const content = (
    <div className="flex flex-col items-center justify-center">
      <div className="relative">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600/20 to-blue-600/20 border border-purple-500/20 flex items-center justify-center">
          <Bot className="w-6 h-6 text-purple-400" />
        </div>
        <div className="absolute -inset-1 rounded-xl bg-gradient-to-br from-purple-600/10 to-blue-600/10 blur-sm animate-pulse" />
      </div>
      <p className="text-gray-400 text-sm mt-4">{message}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        {content}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      {content}
    </div>
  );
}

export function Spinner({ size = "sm" }: { size?: "sm" | "md" | "lg" }) {
  const sizeClass = size === "sm" ? "w-4 h-4" : size === "md" ? "w-6 h-6" : "w-8 h-8";
  return (
    <div
      className={`${sizeClass} border-2 border-purple-500 border-t-transparent rounded-full animate-spin`}
    />
  );
}
