
import React from 'react';
import { ChevronLeft } from 'lucide-react';

export const SubHeader = ({ title, onBack }) => (
  <div className="flex items-center gap-3 mb-6">
    <button onClick={onBack} className="p-2 bg-[#18181b] rounded-full border border-white/10 hover:bg-[#27272a] transition-colors">
      <ChevronLeft size={20} className="text-gray-300" />
    </button>
    <h2 className="text-xl font-bold">{title}</h2>
  </div>
);
