import React from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Building2,
  Send,
  Globe2,
  Coins,
  FilePlus,
  FileOutput,
} from 'lucide-react';
import { TransactionCategory } from '../../types/ebranch';

export type SubServiceSelection =
  | { category: 'tunai'; variant: 'setor_tunai' | 'tarik_tunai' }
  | { category: 'transfer'; variant: 'antar_bni' | 'bank_lain' }
  | { category: 'valas_otr'; variant: 'otr_remittance' | 'beli_jual_valas' }
  | { category: 'warkat'; variant: 'setoran_warkat' | 'penarikan_warkat' };

interface SubMenuScreenProps {
  category: Exclude<TransactionCategory, 'virtual_account'>;
  onSelectSub: (selection: SubServiceSelection) => void;
  onBack: () => void;
}

interface SubCardConfig {
  label: string;
  selection: SubServiceSelection;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  accent: 'turq' | 'orange';
}

const SUB_MENU_MAP: Record<
  Exclude<TransactionCategory, 'virtual_account'>,
  { title: string; cards: SubCardConfig[] }
> = {
  tunai: {
    title: 'Transaksi Tunai',
    cards: [
      {
        label: 'Setoran Tunai',
        selection: { category: 'tunai', variant: 'setor_tunai' },
        icon: ArrowDownToLine,
        accent: 'turq',
      },
      {
        label: 'Tarikan Tunai',
        selection: { category: 'tunai', variant: 'tarik_tunai' },
        icon: ArrowUpFromLine,
        accent: 'orange',
      },
    ],
  },
  transfer: {
    title: 'Transfer',
    cards: [
      {
        label: 'Transfer ke Rekening BNI',
        selection: { category: 'transfer', variant: 'antar_bni' },
        icon: Building2,
        accent: 'turq',
      },
      {
        label: 'Transfer ke Bank Lain',
        selection: { category: 'transfer', variant: 'bank_lain' },
        icon: Send,
        accent: 'orange',
      },
    ],
  },
  valas_otr: {
    title: 'Valuta Asing',
    cards: [
      {
        label: 'Kiriman Uang Valas (OTR)',
        selection: { category: 'valas_otr', variant: 'otr_remittance' },
        icon: Globe2,
        accent: 'turq',
      },
      {
        label: 'Beli / Jual Valas',
        selection: { category: 'valas_otr', variant: 'beli_jual_valas' },
        icon: Coins,
        accent: 'orange',
      },
    ],
  },
  warkat: {
    title: 'Warkat',
    cards: [
      {
        label: 'Setoran Warkat',
        selection: { category: 'warkat', variant: 'setoran_warkat' },
        icon: FilePlus,
        accent: 'turq',
      },
      {
        label: 'Penarikan Warkat',
        selection: { category: 'warkat', variant: 'penarikan_warkat' },
        icon: FileOutput,
        accent: 'orange',
      },
    ],
  },
};

export const SubMenuScreen: React.FC<SubMenuScreenProps> = ({
  category,
  onSelectSub,
  onBack,
}) => {
  const config = SUB_MENU_MAP[category];

  return (
    <div className="mx-auto flex min-h-[calc(100vh-66px)] max-w-[1000px] flex-col items-center bg-white px-4 py-9 sm:min-h-[calc(100vh-74px)] sm:px-6 sm:py-14">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] sm:text-sm sm:normal-case sm:tracking-normal">
          Menu
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1C1C1E] sm:text-[28px]">
          {config.title}
        </h1>
        <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-[#3FD8D4]" />
      </div>

      <hr className="my-6 w-full max-w-[540px] border-t border-[#EAEFF2] sm:my-7" />

      {/* Responsive 2-column full-width on mobile, centered fixed cards on desktop */}
      <div className="mt-2 grid w-full max-w-[380px] grid-cols-2 gap-3.5 sm:mt-4 sm:flex sm:max-w-none sm:flex-wrap sm:justify-center sm:gap-10">
        {config.cards.map((card) => {
          const Icon = card.icon;
          const isOrange = card.accent === 'orange';
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onSelectSub(card.selection)}
              className="group flex flex-col items-center rounded-[22px] border border-[#EAEFF2] bg-white px-3.5 py-6 text-center shadow-[0_8px_26px_rgba(0,94,106,0.06)] transition-all duration-200 active:scale-[0.97] hover:-translate-y-1.5 hover:border-[#3FD8D4] hover:shadow-[0_14px_32px_rgba(63,216,212,0.2)] focus:outline-none focus:ring-2 focus:ring-[#3FD8D4] sm:h-[228px] sm:w-[168px] sm:rounded-[24px] sm:pt-5 sm:pb-4"
            >
              <div
                className={`mb-4 flex h-[76px] w-[76px] items-center justify-center rounded-full transition-colors sm:mb-5 sm:h-[112px] sm:w-[112px] ${
                  isOrange
                    ? 'bg-[#FFF4E8] text-[#FF8500] group-hover:bg-[#FF8500]/20'
                    : 'bg-[#EBFDFC] text-[#005E6A] group-hover:bg-[#3FD8D4]/30'
                }`}
              >
                <Icon className="h-8 w-8 sm:h-11 sm:w-11" strokeWidth={1.75} />
              </div>
              <span className="text-[14px] font-bold leading-snug text-[#1C1C1E] sm:text-[15px] sm:leading-[22px]">
                {card.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-10 w-full max-w-[380px] sm:mt-14 sm:w-auto">
        <button
          type="button"
          onClick={onBack}
          className="h-[52px] w-full rounded-full bg-[#F2F4F7] text-[15px] font-bold text-[#1C1C1E] transition active:scale-[0.98] hover:bg-[#E6EAEF] sm:w-[180px]"
        >
          Kembali
        </button>
      </div>
    </div>
  );
};
