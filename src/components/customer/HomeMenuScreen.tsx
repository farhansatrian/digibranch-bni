import React from 'react';
import {
  Banknote,
  ArrowLeftRight,
  FileSpreadsheet,
  Globe2,
  QrCode,
  Sparkles,
  Monitor,
  HelpCircle,
  UserCircle2,
  LogOut,
  History,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { AppMode, CustomerChannel, TransactionCategory } from '../../types/ebranch';
import { DEMO_WONDR_PROFILE } from '../../data/dummyData';
import { DigiBranchLogo } from '../common/DigiBranchLogo';

interface HomeMenuScreenProps {
  channel: CustomerChannel;
  draftCount: number;
  historyCount: number;
  activeTellerCount: number;
  onSelectCategory: (category: TransactionCategory) => void;
  onGoToReview: () => void;
  onOpenWondrLogin: () => void;
  onWondrLogout: () => void;
  onOpenHistory: () => void;
  onSwitchMode: (mode: AppMode) => void;
  onOpenHelp: () => void;
}

interface HomeFeatureCard {
  id: TransactionCategory;
  label: string;
  mobileSubtitle: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  bubbleBg: string;
  bubbleHoverBg: string;
  iconColor: string;
}

const ALL_FEATURES: HomeFeatureCard[] = [
  {
    id: 'tunai',
    label: 'Transaksi Tunai',
    mobileSubtitle: 'Setor & Tarik Tunai',
    icon: Banknote,
    bubbleBg: 'bg-[#EBFDFC]',
    bubbleHoverBg: 'group-hover:bg-[#3FD8D4]/30',
    iconColor: 'text-[#005E6A]',
  },
  {
    id: 'transfer',
    label: 'Transfer',
    mobileSubtitle: 'Antar BNI & Bank Lain',
    icon: ArrowLeftRight,
    bubbleBg: 'bg-[#FFF4E8]',
    bubbleHoverBg: 'group-hover:bg-[#FF8500]/20',
    iconColor: 'text-[#FF8500]',
  },
  {
    id: 'warkat',
    label: 'Warkat',
    mobileSubtitle: 'Cek & Bilyet Giro',
    icon: FileSpreadsheet,
    bubbleBg: 'bg-[#EBFDFC]',
    bubbleHoverBg: 'group-hover:bg-[#3FD8D4]/30',
    iconColor: 'text-[#005E6A]',
  },
  {
    id: 'valas_otr',
    label: 'Valuta Asing',
    mobileSubtitle: 'OTR & Beli/Jual Valas',
    icon: Globe2,
    bubbleBg: 'bg-[#EBFDFC]',
    bubbleHoverBg: 'group-hover:bg-[#3FD8D4]/30',
    iconColor: 'text-[#005E6A]',
  },
  {
    id: 'virtual_account',
    label: 'Setoran Virtual Account',
    mobileSubtitle: 'Pajak, BPJS, Pendidikan & Tagihan',
    icon: QrCode,
    bubbleBg: 'bg-[#FFF4E8]',
    bubbleHoverBg: 'group-hover:bg-[#FF8500]/20',
    iconColor: 'text-[#F15A23]',
  },
];

export const HomeMenuScreen: React.FC<HomeMenuScreenProps> = ({
  channel,
  draftCount,
  historyCount,
  activeTellerCount,
  onSelectCategory,
  onGoToReview,
  onOpenWondrLogin,
  onWondrLogout,
  onOpenHistory,
  onSwitchMode,
  onOpenHelp,
}) => {
  const rowOne = ALL_FEATURES.slice(0, 3);
  const rowTwo = ALL_FEATURES.slice(3, 5);

  const renderDesktopCard = (item: HomeFeatureCard) => {
    const Icon = item.icon;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectCategory(item.id)}
        className="group flex h-[228px] w-[166px] flex-col items-center rounded-[24px] border border-[#EAEFF2] bg-white px-3.5 pt-5 pb-3 text-center shadow-[0_10px_30px_rgba(0,94,106,0.07)] transition-all duration-200 hover:-translate-y-1.5 hover:border-[#3FD8D4] hover:shadow-[0_18px_38px_rgba(63,216,212,0.22)] focus:outline-none focus:ring-2 focus:ring-[#3FD8D4]"
      >
        <div
          className={`mb-5 flex h-[112px] w-[112px] items-center justify-center rounded-full transition-colors ${item.bubbleBg} ${item.bubbleHoverBg} ${item.iconColor}`}
        >
          <Icon className="h-11 w-11" strokeWidth={1.75} />
        </div>
        <span className="text-[15.5px] font-bold leading-[22px] text-[#1C1C1E]">{item.label}</span>
      </button>
    );
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-gradient-to-b from-[#E7FBF9] via-[#FFFFFF] to-[#FFF6EC]">
      {/* Signature wondr top gradient hairline */}
      <div
        aria-hidden="true"
        className="relative z-20 h-[4px] w-full bg-gradient-to-r from-[#3FD8D4] via-[#3FD8D4] to-[#FF8500]"
      />

      {/* Luminous wondr ambient auras */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-[380px] w-[380px] rounded-full bg-[#3FD8D4]/25 blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-[320px] w-[320px] rounded-full bg-[#3FD8D4]/20 blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 right-0 h-[360px] w-[360px] rounded-full bg-[#FF8500]/16 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-[300px] w-[300px] rounded-full bg-[#3FD8D4]/18 blur-[95px]"
      />

      {/* Desktop corner circles */}
      <svg
        aria-hidden="true"
        viewBox="0 0 380 220"
        className="pointer-events-none absolute bottom-0 left-0 hidden w-72 opacity-50 sm:block"
        fill="none"
      >
        <circle cx="54" cy="210" r="110" fill="#3FD8D4" fillOpacity="0.16" />
        <circle cx="155" cy="225" r="78" fill="#FF8500" fillOpacity="0.09" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 380 220"
        className="pointer-events-none absolute bottom-0 right-0 hidden w-72 opacity-55 sm:block"
        fill="none"
      >
        <circle cx="326" cy="205" r="115" fill="#FF8500" fillOpacity="0.11" />
        <circle cx="220" cy="225" r="82" fill="#3FD8D4" fillOpacity="0.16" />
      </svg>

      {/* Top Controls (Compact & Clean on Mobile 360px+) */}
      <div className="relative z-10 flex w-full items-center justify-end gap-1.5 px-4 pt-4 sm:gap-2 sm:px-8 sm:pt-6">
        {channel === 'web' ? (
          <button
            type="button"
            onClick={onOpenWondrLogin}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-2 text-xs font-bold text-[#005E6A] shadow-xs ring-1 ring-[#3FD8D4]/70 backdrop-blur-xs transition active:scale-95 hover:bg-[#EBFDFC] sm:px-4"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF8500]" />
            <span>Masuk wondr</span>
          </button>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenHistory}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-2 text-xs font-bold text-[#005E6A] shadow-xs ring-1 ring-[#3FD8D4]/60 transition active:scale-95 hover:bg-[#EBFDFC] sm:px-3.5"
            >
              <History className="h-3.5 w-3.5 text-[#005E6A]" />
              <span>Riwayat</span>
              {historyCount > 0 && (
                <span className="rounded-full bg-[#3FD8D4] px-1.5 text-[10px] font-extrabold text-[#004650]">
                  {historyCount}
                </span>
              )}
            </button>
            <span className="hidden items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#1C1C1E] ring-1 ring-[#E8ECEF] sm:inline-flex">
              <UserCircle2 className="h-3.5 w-3.5 text-[#005E6A]" />
              {DEMO_WONDR_PROFILE.fullName}
            </span>
            <button
              type="button"
              onClick={onWondrLogout}
              className="rounded-full bg-white/90 p-2 text-[#757575] ring-1 ring-[#E8ECEF] transition active:scale-95 hover:bg-rose-50 hover:text-rose-600"
              title="Keluar akun wondr"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => onSwitchMode('teller')}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#FF8500] px-3 py-2 text-xs font-bold text-white shadow-[0_4px_14px_rgba(255,133,0,0.3)] transition active:scale-95 hover:bg-[#E67600] sm:px-4"
        >
          <Monitor className="h-3.5 w-3.5" />
          <span>Portal Teller</span>
          {activeTellerCount > 0 && (
            <span className="rounded-full bg-white/25 px-1.5 text-[10px] font-extrabold">
              {activeTellerCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenHelp}
          className="rounded-full bg-white/90 p-2 text-[#757575] shadow-xs ring-1 ring-[#E8ECEF] transition active:scale-95 hover:bg-[#EBFDFC] hover:text-[#005E6A]"
          title="Panduan Layanan"
          aria-label="Panduan Layanan"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
      </div>

      {/* Main Content */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pt-6 pb-10 sm:py-12">
        <div className="mb-8 sm:mb-14">
          <DigiBranchLogo size="lg" />
        </div>

        {/* MOBILE LAYOUT (< 640px): Symmetrical Native wondr Mobile 2x2 Grid + Full-Width 5th Card */}
        <div className="grid w-full max-w-[380px] grid-cols-2 gap-3.5 sm:hidden">
          {ALL_FEATURES.slice(0, 4).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCategory(item.id)}
                className="group flex flex-col items-center rounded-[22px] border border-[#EAEFF2] bg-white px-3.5 py-5 text-center shadow-[0_8px_24px_rgba(0,94,106,0.06)] transition active:scale-[0.97] active:border-[#3FD8D4]"
              >
                <div
                  className={`mb-3 flex h-[64px] w-[64px] items-center justify-center rounded-full ${item.bubbleBg} ${item.iconColor}`}
                >
                  <Icon className="h-7 w-7" strokeWidth={1.85} />
                </div>
                <span className="text-[14px] font-bold leading-snug text-[#1C1C1E]">
                  {item.label}
                </span>
                <span className="mt-1 text-[11px] font-medium leading-tight text-[#757575]">
                  {item.mobileSubtitle}
                </span>
              </button>
            );
          })}

          {/* 5th Service: Full-width sleek horizontal card (Zero lonely orphan card!) */}
          {(() => {
            const va = ALL_FEATURES[4];
            const VaIcon = va.icon;
            return (
              <button
                type="button"
                onClick={() => onSelectCategory(va.id)}
                className="col-span-2 flex items-center justify-between gap-3.5 rounded-[22px] border border-[#EAEFF2] bg-white px-4 py-4 text-left shadow-[0_8px_24px_rgba(0,94,106,0.06)] transition active:scale-[0.98] active:border-[#3FD8D4]"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-full ${va.bubbleBg} ${va.iconColor}`}
                  >
                    <VaIcon className="h-6 w-6" strokeWidth={1.85} />
                  </div>
                  <div>
                    <p className="text-[14.5px] font-bold text-[#1C1C1E]">{va.label}</p>
                    <p className="mt-0.5 text-[11.5px] font-medium text-[#757575]">
                      {va.mobileSubtitle}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-[#9BA6B0]" />
              </button>
            );
          })()}
        </div>

        {/* DESKTOP / TABLET LAYOUT (>= 640px): Exact eBranch 3 + 2 Centered Cards */}
        <div className="hidden flex-col items-center gap-9 sm:flex">
          <div className="flex flex-wrap justify-center gap-9">
            {rowOne.map(renderDesktopCard)}
          </div>
          <div className="flex flex-wrap justify-center gap-9">
            {rowTwo.map(renderDesktopCard)}
          </div>
        </div>

        {draftCount > 0 && (
          <button
            type="button"
            onClick={onGoToReview}
            className="mt-8 inline-flex w-full max-w-[380px] items-center justify-center gap-2.5 rounded-full bg-[#3FD8D4] px-7 py-3.5 text-sm font-extrabold text-[#004650] shadow-[0_8px_22px_rgba(63,216,212,0.35)] transition active:scale-[0.98] hover:bg-[#2BC7C3] sm:mt-10 sm:w-auto"
          >
            <span>Lanjutkan Daftar Transaksi ({draftCount})</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </main>
    </div>
  );
};
