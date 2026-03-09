
import React from 'react';
import { ChevronRight } from 'lucide-react';

export const MenuItem = ({ icon: Icon, label, color = "text-white", onClick = () => {} }) => (
  <button onClick={onClick} className="w-full flex items-center justify-between p-4 bg-[#18181b] border-b border-white/5 last:border-0 hover:bg-[#27272a] transition-colors">
    <div className="flex items-center gap-3">
      <Icon size={18} className={color} />
      <span className="text-sm font-medium text-white">{label}</span>
    </div>
    <ChevronRight size={16} className="text-gray-500" />
  </button>
);
