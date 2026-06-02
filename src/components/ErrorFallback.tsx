"use client";

interface ErrorFallbackProps {
  error: Error;
  reset: () => void;
}

export default function ErrorFallback({ error, reset }: ErrorFallbackProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-5xl mb-4 opacity-50">😢</div>
      <h3 className="text-lg font-medium text-gray-400 mb-2">出错了</h3>
      <p className="text-sm text-gray-500 mb-4">{error.message}</p>
      <button
        onClick={reset}
        className="px-4 py-2 rounded-lg neon-border border-neon-cyan/30 text-neon-cyan hover:bg-neon-cyan/10 transition-all duration-200 text-sm"
      >
        重试
      </button>
    </div>
  );
}
