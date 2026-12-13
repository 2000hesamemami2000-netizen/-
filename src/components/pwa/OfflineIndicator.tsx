import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl border border-amber-400/50 bg-[#0A261B]/95 px-3.5 py-2 text-xs font-bold text-amber-200 shadow-xl backdrop-blur-md">
      <WifiOff className="h-4 w-4 text-amber-300 shrink-0" />
      <span>حالت آفلاین — تمام بازی و پیشرفت‌ها فعال است</span>
    </div>
  );
};
