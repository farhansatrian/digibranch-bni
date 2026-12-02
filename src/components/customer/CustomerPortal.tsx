import React, { useState } from 'react';
import { Clock, ChevronRight } from 'lucide-react';
import {
  AppMode,
  CustomerChannel,
  ReferenceBatch,
  TransactionCategory,
  TransactionItem,
} from '../../types/ebranch';
import { MAX_ITEMS_PER_BARCODE } from '../../data/dummyData';
import { useEBranch } from '../../store/ebranchStore';
import { recordRateLimitAttempt } from '../../utils/rateLimiter';
import { formatCurrency, formatTimestampId } from '../../utils/formatters';
import { BrandHeaderBar } from '../common/BrandHeaderBar';
import { HomeMenuScreen } from './HomeMenuScreen';
import { SubMenuScreen, SubServiceSelection } from './SubMenuScreen';
import { StageProgressBar } from './StageProgressBar';
import { ActiveFormSelection, TransactionForm } from './TransactionForm';
import { DraftReviewList } from './DraftReviewList';
import { ReferenceCodeCard } from './ReferenceCodeCard';
import { WondrLoginModal } from './WondrLoginModal';

interface CustomerPortalProps {
  activeTellerCount: number;
  onSwitchMode: (mode: AppMode) => void;
  onOpenHelp: () => void;
}

type CustomerView = 'home' | 'submenu' | 'form' | 'review' | 'result' | 'history';

export const CustomerPortal: React.FC<CustomerPortalProps> = ({
  activeTellerCount,
  onSwitchMode,
  onOpenHelp,
}) => {
  const { batches, createBatch } = useEBranch();

  const [channel, setChannel] = useState<CustomerChannel>('web');
  const [showWondrLogin, setShowWondrLogin] = useState(false);

  const [view, setView] = useState<CustomerView>('home');
  const [activeCategory, setActiveCategory] =
    useState<Exclude<TransactionCategory, 'virtual_account'>>('tunai');
  const [activeFormSelection, setActiveFormSelection] = useState<ActiveFormSelection>({
    category: 'tunai',
    variant: 'setor_tunai',
  });

  const [draftItems, setDraftItems] = useState<TransactionItem[]>([]);
  const [createdBatch, setCreatedBatch] = useState<ReferenceBatch | null>(null);

  const wondrHistory = batches.filter((b) => b.channel === 'wondr');

  const handleSelectHomeCategory = (category: TransactionCategory) => {
    if (category === 'virtual_account') {
      setActiveFormSelection({ category: 'virtual_account', variant: 'va' });
      setView('form');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveCategory(category);
    setView('submenu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSubService = (selection: SubServiceSelection) => {
    setActiveFormSelection(selection);
    setView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectNextServiceFromReview = (selection: ActiveFormSelection) => {
    setActiveFormSelection(selection);
    setView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddItem = (item: TransactionItem) => {
    setDraftItems((prev) => [...prev, item].slice(0, MAX_ITEMS_PER_BARCODE));
    setView('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRemoveItem = (id: string) => {
    setDraftItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      if (next.length === 0) setView('home');
      return next;
    });
  };

  const handleSubmitDraft = (paperlessEmail?: string) => {
    recordRateLimitAttempt();
    const batch = createBatch({
      items: draftItems,
      channel,
      paperlessEmail,
    });
    setCreatedBatch(batch);
    setDraftItems([]);
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateNew = () => {
    setDraftItems([]);
    setCreatedBatch(null);
    setView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWondrLogout = () => {
    setChannel('web');
    if (view === 'history') setView('home');
  };

  const activeStage: 1 | 2 | 3 | null =
    view === 'form' ? 1 : view === 'review' ? 2 : view === 'result' ? 3 : null;

  return (
    <div className="min-h-screen bg-white">
      {view === 'home' ? (
        <HomeMenuScreen
          channel={channel}
          draftCount={draftItems.length}
          historyCount={wondrHistory.length}
          activeTellerCount={activeTellerCount}
          onSelectCategory={handleSelectHomeCategory}
          onGoToReview={() => setView('review')}
          onOpenWondrLogin={() => setShowWondrLogin(true)}
          onWondrLogout={handleWondrLogout}
          onOpenHistory={() => setView('history')}
          onSwitchMode={onSwitchMode}
          onOpenHelp={onOpenHelp}
        />
      ) : (
        <>
          <BrandHeaderBar
            mode="customer"
            channel={channel}
            onLogoClick={() => setView('home')}
            onModeChange={onSwitchMode}
            onOpenWondrLogin={() => setShowWondrLogin(true)}
            onWondrLogout={handleWondrLogout}
            onOpenHistory={channel === 'wondr' ? () => setView('history') : undefined}
            onOpenHelp={onOpenHelp}
            historyCount={wondrHistory.length}
            activeTellerCount={activeTellerCount}
          />

          {activeStage && <StageProgressBar currentStage={activeStage} />}

          {view === 'submenu' && (
            <SubMenuScreen
              category={activeCategory}
              onSelectSub={handleSelectSubService}
              onBack={() => setView('home')}
            />
          )}

          {view === 'form' && (
            <TransactionForm
              selection={activeFormSelection}
              channel={channel}
              onBack={() => {
                if (draftItems.length > 0) {
                  setView('review');
                } else if (activeFormSelection.category === 'virtual_account') {
                  setView('home');
                } else {
                  setView('submenu');
                }
              }}
              onAddItem={handleAddItem}
            />
          )}

          {view === 'review' && (
            <DraftReviewList
              items={draftItems}
              channel={channel}
              onSelectNextService={handleSelectNextServiceFromReview}
              onRemoveItem={handleRemoveItem}
              onSubmitDraft={handleSubmitDraft}
            />
          )}

          {view === 'result' && createdBatch && (
            <ReferenceCodeCard batch={createdBatch} onCreateNew={handleCreateNew} />
          )}

          {view === 'history' && channel === 'wondr' && (
            <div className="mx-auto max-w-[1000px] px-4 py-8 sm:px-10 sm:py-10">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-extrabold tracking-tight text-[#1C1C1E] sm:text-[28px]">
                  Riwayat Transaksi wondr
                </h1>
                <button
                  type="button"
                  onClick={() => setView('home')}
                  className="h-[44px] rounded-full bg-[#F2F4F7] px-6 text-sm font-bold text-[#1C1C1E] hover:bg-[#E6EAEF]"
                >
                  Kembali
                </button>
              </div>

              <div className="mt-5 rounded-[24px] border-0 bg-white sm:border-[2px] sm:border-[#EAEFF2] sm:p-10 sm:shadow-[0_8px_30px_rgba(0,94,106,0.04)]">
                {wondrHistory.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#757575]">
                    Belum ada riwayat kode referensi pada akun wondr Anda.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EAEFF2] rounded-2xl border border-[#EAEFF2]">
                    {wondrHistory.map((b) => {
                      const total = b.items.reduce((s, i) => s + i.nominalIdrEquivalent, 0);
                      return (
                        <button
                          key={b.referenceCode}
                          type="button"
                          onClick={() => {
                            setCreatedBatch(b);
                            setView('result');
                          }}
                          className="flex w-full items-center justify-between p-4 text-left transition hover:bg-[#EBFDFC]/60 sm:px-6"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono text-base font-extrabold text-[#005E6A]">
                                {b.referenceCode}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                  b.status === 'selesai'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : b.status === 'ditolak'
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-[#EBFDFC] text-[#005E6A] ring-1 ring-[#3FD8D4]/60'
                                }`}
                              >
                                {b.status.replace('_', ' ')}
                              </span>
                            </div>
                            <p className="mt-1 truncate text-sm font-semibold text-[#1C1C1E]">
                              {b.items.length} item • {b.items[0]?.label}
                              {b.items.length > 1 ? ' dan lainnya' : ''}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 text-xs text-[#757575]">
                              <Clock className="h-3.5 w-3.5" />
                              {formatTimestampId(b.createdAt)}
                            </p>
                          </div>
                          <div className="ml-4 flex items-center gap-2">
                            <span className="font-mono text-sm font-extrabold text-[#005E6A] tabular-nums">
                              {formatCurrency(total, 'IDR')}
                            </span>
                            <ChevronRight className="h-4 w-4 text-[#757575]" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      <WondrLoginModal
        isOpen={showWondrLogin}
        onClose={() => setShowWondrLogin(false)}
        onSuccess={() => {
          setChannel('wondr');
          setShowWondrLogin(false);
        }}
      />
    </div>
  );
};
