import React from 'react';

interface StageProgressBarProps {
  currentStage: 1 | 2 | 3;
}

const STAGES = [
  { num: 1 as const, label: 'Isi Form', shortLabel: 'Isi Form' },
  { num: 2 as const, label: 'Konfirmasi Form', shortLabel: 'Konfirmasi' },
  { num: 3 as const, label: 'Ringkasan Transaksi', shortLabel: 'Ringkasan' },
];

export const StageProgressBar: React.FC<StageProgressBarProps> = ({ currentStage }) => {
  return (
    <div className="sticky top-[66px] z-20 w-full border-b border-[#F0F2F5] bg-white/95 backdrop-blur-md sm:static sm:bg-white">
      <div className="mx-auto max-w-[1000px] px-4 pt-3.5 pb-3 sm:px-10 sm:pt-5 sm:pb-4">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-5">
          {STAGES.map((stage) => {
            const isActive = currentStage === stage.num;
            const isDone = currentStage > stage.num;
            return (
              <div key={stage.num} className="flex flex-col items-center">
                <div
                  className={`h-[4px] w-full rounded-full transition-colors sm:h-[5px] ${
                    isActive
                      ? 'bg-[#3FD8D4]'
                      : isDone
                        ? 'bg-[#005E6A]'
                        : 'bg-[#E8ECEF]'
                  }`}
                />
                <span
                  className={`mt-2 text-center text-[11.5px] leading-tight sm:mt-2.5 sm:text-[15px] ${
                    isActive
                      ? 'font-bold text-[#1C1C1E]'
                      : isDone
                        ? 'font-semibold text-[#005E6A]'
                        : 'font-medium text-[#757575]'
                  }`}
                >
                  <span className="sm:hidden">{stage.shortLabel}</span>
                  <span className="hidden sm:inline">{stage.label}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
