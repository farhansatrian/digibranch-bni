import React from 'react';
import { Monitor, UserCircle2, LogOut, History, HelpCircle, Sparkles, ArrowLeft } from 'lucide-react';
import { AppMode, CustomerChannel } from '../../types/ebranch';
import { DEMO_WONDR_PROFILE } from '../../data/dummyData';
import { DigiBranchLogo } from './DigiBranchLogo';

interface BrandHeaderBarProps {
  mode: AppMode;
  channel: CustomerChannel;
  onLogoClick: () => void;
  onModeChange: (mode: AppMode) => void;
  onOpenWondrLogin: () => void;
  onWondrLogout: () => void;
  onOpenHistory?: () => void;
  onOpenHelp: () => void;
  historyCount?: number;
  activeTellerCount?: number;
}

export const BrandHeaderBar: React.FC<BrandHeaderBarProps> = ({
  mode,
  channel,
  onLogoClick,
  onModeChange,
  onOpenWondrLogin,
  onWondrLogout,
  onOpenHistory,
  onOpenHelp,
  historyCount = 0,
  activeTellerCount = 0,
}) => {
  return (
    <header className="sticky top-0 z-30 h-[66px] w-full overflow-hidden border-b border-[#EAEFF2] bg-white/95 backdrop-blur-md sm:h-[74px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-80 rounded-full bg-[#3FD8D4]/20 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#3FD8D4] via-[#3FD8D4] to-[#FF8500]"
      />

      <div
        className={`relative mx-auto flex h-[63px] items-center justify-between px-3.5 sm:h-[71px] sm:px-8 ${
          mode === 'teller' ? 'max-w-[1400px]' : 'max-w-[1000px]'
        }`}
      >
        <button
          type="button"
          onClick={onLogoClick}
          className="flex shrink-0 items-center active:opacity-80 focus:outline-none"
          aria-label="Kembali ke beranda digi branch BNI"
        >
          <DigiBranchLogo size="sm" />
        </button>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {mode === 'customer' ? (
            <>
              {channel === 'web' ? (
                <button
                  type="button"
                  onClick={onOpenWondrLogin}
                  className="inline-flex items-center gap-1 rounded-full bg-[#EBFDFC] px-3 py-1.5 text-[11px] font-bold text-[#005E6A] ring-1 ring-[#3FD8D4]/70 transition active:scale-95 hover:bg-[#D4F7F5] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-xs"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#FF8500]" />
                  <span>Masuk wondr</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  {onOpenHistory && (
                    <button
                      type="button"
                      onClick={onOpenHistory}
                      className="inline-flex items-center gap-1 rounded-full bg-[#EBFDFC] px-2.5 py-1.5 text-[11px] font-bold text-[#005E6A] ring-1 ring-[#3FD8D4]/60 transition active:scale-95 hover:bg-[#D4F7F5] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-xs"
                    >
                      <History className="h-3.5 w-3.5 text-[#005E6A]" />
                      <span className="hidden sm:inline">Riwayat</span>
                      {historyCount > 0 && (
                        <span className="rounded-full bg-[#3FD8D4] px-1.5 text-[10px] font-extrabold text-[#004650]">
                          {historyCount}
                        </span>
                      )}
                    </button>
                  )}
                  <div className="hidden items-center gap-1.5 rounded-full bg-[#F7F8FA] px-3 py-2 text-xs font-semibold text-[#1C1C1E] ring-1 ring-[#E8ECEF] md:inline-flex">
                    <UserCircle2 className="h-3.5 w-3.5 text-[#005E6A]" />
                    <span>{DEMO_WONDR_PROFILE.fullName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onWondrLogout}
                    className="rounded-full bg-[#F7F8FA] p-1.5 text-[#757575] ring-1 ring-[#E8ECEF] transition active:scale-95 hover:bg-rose-50 hover:text-rose-600 sm:p-2"
                    title="Keluar akun wondr"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => onModeChange('teller')}
                className="inline-flex items-center gap-1 rounded-full bg-[#FF8500] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-[0_4px_12px_rgba(255,133,0,0.28)] transition active:scale-95 hover:bg-[#E67600] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs"
                title="Portal Teller ICONs"
              >
                <Monitor className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Portal Teller</span>
                {activeTellerCount > 0 && (
                  <span className="rounded-full bg-white/25 px-1.5 text-[10px] font-extrabold">
                    {activeTellerCount}
                  </span>
                )}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onModeChange('customer')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3FD8D4] px-3.5 py-1.5 text-xs font-bold text-[#004650] shadow-[0_4px_12px_rgba(63,216,212,0.3)] transition active:scale-95 hover:bg-[#2BC7C3] sm:px-4 sm:py-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Layanan Nasabah</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenHelp}
            className="rounded-full bg-[#F7F8FA] p-1.5 text-[#757575] ring-1 ring-[#E8ECEF] transition active:scale-95 hover:bg-[#EBFDFC] hover:text-[#005E6A] sm:p-2"
            title="Panduan Layanan"
            aria-label="Panduan Layanan"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
