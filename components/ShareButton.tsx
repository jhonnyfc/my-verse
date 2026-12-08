"use client";

import { Share2, Check } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ShareButtonProps {
  text?: string;
  title?: string;
  url?: string;
  className?: string;
}

export function ShareButton({ text, title, url, className }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const targetUrl = url
      ? new URL(url, window.location.origin).toString()
      : window.location.href;

    const shareText = text ? `${targetUrl}\n\n${text}` : targetUrl;

    const shareData = {
      title,
      text: shareText,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      // Fallback to copy to clipboard
      try {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error("Failed to copy:", err);
      }
    }
  };

  return (
    <button
      onClick={handleShare}
      className={cn(
        "group flex items-center text-sm font-medium text-neutral-400 hover:text-white transition-colors",
        className,
      )}
    >
      {copied ? (
        <>
          Copied
          <Check className="w-4 h-4 ml-1.5 transition-transform" />
        </>
      ) : (
        <>
          Share
          <Share2 className="w-4 h-4 ml-1.5 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
        </>
      )}
    </button>
  );
}
