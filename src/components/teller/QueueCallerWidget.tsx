import React, { useState } from 'react';
import {
  Megaphone,
  SkipForward,
  RotateCcw,
  CheckCheck,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Users,
} from 'lucide-react';
import { useEBranch } from '../../store/ebranchStore';

export const QueueCallerWidget: React.FC = () => {
  const {
    queueState,
    callNextQueue,
    recallQueue,
    finishCurrentQueue,
    toggleQueueSound,
  } = useEBranch();
  const [collapsed, setCollapsed] = useState(false);
  const [pulse, setPulse] = useState(false);

  const ticketCode = `${queueState.prefix}-${String(queueState.currentNumber).padStart(3, '0')}`;

  const triggerPulse = () => {
    setPulse(true);
    setTimeout(() => setPulse(false), 600);
  };

  return (
    <div className="overflow-hidden rounded-[22px] border border-[#EAEFF2] bg-white shadow-[0_6px_22px_rgba(0,94,106,0.04)]">
      {/* Bright wondr Turquoise Header */}
      <div className="flex items-center justify-between bg-gradient-to-r from-[#3FD8D4] to-[#63E4E0] px-4 py-3 text-[#004650]">
        <div className="flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-[#004650]" />
          <div>
            <p className="text-xs font-extrabold leading-tight">Pemanggil Antrean</p>
            <p className="text-[10px] font-semibold text-[#005E6A]">{queueState.counterLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleQueueSound}
            className="rounded-full bg-white/40 p-1.5 text-[#004650] transition hover:bg-white/70"
            title={queueState.soundEnabled ? 'Nonaktifkan suara bel' : 'Aktifkan suara bel'}
          >
            {queueState.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 opacity-60" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-full bg-white/40 p-1.5 text-[#004650] transition hover:bg-white/70"
            aria-label="Lipat atau buka panel antrean"
          >
            {collapsed ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {collapsed ? (
        <div className="flex items-center justify-between bg-[#F7F8FA] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-lg font-extrabold text-[#005E6A]">{ticketCode}</span>
            <span className="rounded-full bg-[#EBFDFC] px-2 py-0.5 text-[10px] font-bold text-[#005E6A]">
              Sisa {queueState.remainingInQueue}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              callNextQueue();
              triggerPulse();
            }}
            className="inline-flex items-center gap-1 rounded-full bg-[#FF8500] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#E67600]"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Berikutnya</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3 p-4">
          <div
            className={`flex items-center justify-between rounded-2xl border p-3.5 transition ${
              pulse ? 'border-[#FF8500] bg-[#FFF4E8]' : 'border-[#EAEFF2] bg-[#F7F8FA]'
            }`}
          >
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#757575]">
                Nomor Aktif
              </p>
              <p className="font-mono text-3xl font-extrabold tracking-tight text-[#005E6A] tabular-nums">
                {ticketCode}
              </p>
            </div>
            <div className="text-right">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  queueState.isServing
                    ? 'bg-[#EBFDFC] text-[#005E6A] ring-1 ring-[#3FD8D4]'
                    : 'bg-slate-200 text-[#757575]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    queueState.isServing ? 'animate-pulse bg-[#00A89D]' : 'bg-[#757575]'
                  }`}
                />
                {queueState.isServing ? 'Melayani' : 'Selesai'}
              </span>
              <p className="mt-1.5 flex items-center justify-end gap-1 text-[11px] font-semibold text-[#757575]">
                <Users className="h-3.5 w-3.5 text-[#005E6A]" />
                Sisa:{' '}
                <span className="font-mono font-bold text-[#1C1C1E]">
                  {queueState.remainingInQueue}
                </span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                callNextQueue();
                triggerPulse();
              }}
              className="col-span-3 flex items-center justify-center gap-1.5 rounded-full bg-[#FF8500] px-3 py-2.5 text-xs font-bold text-white shadow-[0_4px_12px_rgba(255,133,0,0.28)] transition hover:bg-[#E67600]"
            >
              <SkipForward className="h-4 w-4" />
              <span>Panggil Berikutnya</span>
            </button>

            <button
              type="button"
              onClick={() => {
                recallQueue();
                triggerPulse();
              }}
              className="col-span-2 flex items-center justify-center gap-1.5 rounded-full bg-[#F2F4F7] px-2.5 py-2 text-[11px] font-bold text-[#1C1C1E] transition hover:bg-[#E6EAEF]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Panggil Ulang</span>
            </button>

            <button
              type="button"
              onClick={finishCurrentQueue}
              disabled={!queueState.isServing}
              className="flex items-center justify-center gap-1 rounded-full bg-[#EBFDFC] px-2.5 py-2 text-[11px] font-bold text-[#005E6A] ring-1 ring-[#3FD8D4]/70 transition hover:bg-[#3FD8D4]/30 disabled:opacity-45"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Selesai</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
