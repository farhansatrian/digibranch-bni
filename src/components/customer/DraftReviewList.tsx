import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Sparkles,
  Mail,
  AlertTriangle,
  Lock,
  ShieldCheck,
  ChevronDown,
  Banknote,
  ArrowLeftRight,
  FileSpreadsheet,
  Globe2,
  QrCode,
  ArrowDownToLine,
  ArrowUpFromLine,
  Building2,
  Send,
  Coins,
  FilePlus,
  FileOutput,
  X,
} from 'lucide-react';
import { CustomerChannel, TransactionCategory, TransactionItem } from '../../types/ebranch';
import {
  DEMO_WONDR_PROFILE,
  MAX_ITEMS_PER_BARCODE,
  SOFT_NUDGE_THRESHOLD,
} from '../../data/dummyData';
import { formatCurrency, maskAccountName, toTerbilang } from '../../utils/formatters';
import { checkRateLimit, RateLimitStatus } from '../../utils/rateLimiter';
import { ActiveFormSelection } from './TransactionForm';
import { SubServiceSelection } from './SubMenuScreen';

interface DraftReviewListProps {
  items: TransactionItem[];
  channel: CustomerChannel;
  onSelectNextService: (selection: ActiveFormSelection) => void;
  onRemoveItem: (id: string) => void;
  onSubmitDraft: (paperlessEmail?: string) => void;
}

interface MiniCategoryOption {
  id: TransactionCategory;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  bubbleBg: string;
  iconColor: string;
}

const MINI_CATEGORIES: MiniCategoryOption[] = [
  {
    id: 'tunai',
    label: 'Transaksi Tunai',
    icon: Banknote,
    bubbleBg: 'bg-[#EBFDFC]',
    iconColor: 'text-[#005E6A]',
  },
  {
    id: 'transfer',
    label: 'Transfer',
    icon: ArrowLeftRight,
    bubbleBg: 'bg-[#FFF4E8]',
    iconColor: 'text-[#FF8500]',
  },
  {
    id: 'warkat',
    label: 'Warkat',
    icon: FileSpreadsheet,
    bubbleBg: 'bg-[#EBFDFC]',
    iconColor: 'text-[#005E6A]',
  },
  {
    id: 'valas_otr',
    label: 'Valuta Asing',
    icon: Globe2,
    bubbleBg: 'bg-[#EBFDFC]',
    iconColor: 'text-[#005E6A]',
  },
  {
    id: 'virtual_account',
    label: 'Setoran Virtual Account',
    icon: QrCode,
    bubbleBg: 'bg-[#FFF4E8]',
    iconColor: 'text-[#F15A23]',
  },
];

const SUB_OPTIONS: Record<
  Exclude<TransactionCategory, 'virtual_account'>,
  {
    title: string;
    items: {
      label: string;
      selection: SubServiceSelection;
      icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    }[];
  }
> = {
  tunai: {
    title: 'Pilih Jenis Transaksi Tunai',
    items: [
      {
        label: 'Setoran Tunai',
        selection: { category: 'tunai', variant: 'setor_tunai' },
        icon: ArrowDownToLine,
      },
      {
        label: 'Tarikan Tunai',
        selection: { category: 'tunai', variant: 'tarik_tunai' },
        icon: ArrowUpFromLine,
      },
    ],
  },
  transfer: {
    title: 'Pilih Tujuan Transfer',
    items: [
      {
        label: 'Transfer ke Rekening BNI',
        selection: { category: 'transfer', variant: 'antar_bni' },
        icon: Building2,
      },
      {
        label: 'Transfer ke Bank Lain',
        selection: { category: 'transfer', variant: 'bank_lain' },
        icon: Send,
      },
    ],
  },
  warkat: {
    title: 'Pilih Layanan Warkat',
    items: [
      {
        label: 'Setoran Warkat',
        selection: { category: 'warkat', variant: 'setoran_warkat' },
        icon: FilePlus,
      },
      {
        label: 'Penarikan Warkat',
        selection: { category: 'warkat', variant: 'penarikan_warkat' },
        icon: FileOutput,
      },
    ],
  },
  valas_otr: {
    title: 'Pilih Layanan Valuta Asing',
    items: [
      {
        label: 'Kiriman Uang Valas (OTR)',
        selection: { category: 'valas_otr', variant: 'otr_remittance' },
        icon: Globe2,
      },
      {
        label: 'Beli / Jual Valas',
        selection: { category: 'valas_otr', variant: 'beli_jual_valas' },
        icon: Coins,
      },
    ],
  },
};

export const DraftReviewList: React.FC<DraftReviewListProps> = ({
  items,
  channel,
  onSelectNextService,
  onRemoveItem,
  onSubmitDraft,
}) => {
  const [sendPaperless, setSendPaperless] = useState(channel === 'wondr');
  const [paperlessEmail, setPaperlessEmail] = useState(DEMO_WONDR_PROFILE.email);
  const [humanVerified, setHumanVerified] = useState(channel === 'wondr');
  const [rateLimit, setRateLimit] = useState<RateLimitStatus>(() => checkRateLimit());
  const [submitError, setSubmitError] = useState('');

  // Inline slide-down service picker states
  const [showServicePicker, setShowServicePicker] = useState(false);
  const [selectedMiniCat, setSelectedMiniCat] =
    useState<Exclude<TransactionCategory, 'virtual_account'> | null>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setRateLimit(checkRateLimit()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (channel === 'wondr') {
      setHumanVerified(true);
      setSendPaperless(true);
    } else {
      setHumanVerified(false);
      setSendPaperless(false);
    }
  }, [channel]);

  const handleTogglePicker = () => {
    setShowServicePicker((prev) => {
      const next = !prev;
      if (!next) {
        setSelectedMiniCat(null);
      } else {
        setTimeout(() => {
          pickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 120);
      }
      return next;
    });
  };

  const handleMiniCategoryClick = (catId: TransactionCategory) => {
    if (catId === 'virtual_account') {
      onSelectNextService({ category: 'virtual_account', variant: 'va' });
      return;
    }
    setSelectedMiniCat((prev) => (prev === catId ? null : catId));
    setTimeout(() => {
      pickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  };

  const totalIdr = items.reduce((sum, item) => sum + item.nominalIdrEquivalent, 0);
  const expectedPrefix = items.length > 1 ? 'MLT' : items[0]?.prefix ?? 'F0';
  const showSmartNudge = items.length > SOFT_NUDGE_THRESHOLD;
  const atBarcodeLimit = items.length >= MAX_ITEMS_PER_BARCODE;
  const hasSub10kOtr = items.some(
    (i) => i.category === 'valas_otr' && (i.usdEquivalent ?? 0) <= 10000
  );

  const handleConfirm = () => {
    setSubmitError('');
    const currentLimit = checkRateLimit();
    setRateLimit(currentLimit);

    if (!currentLimit.allowed) {
      setSubmitError(
        `Terlalu banyak permintaan dalam waktu singkat. Silakan coba kembali dalam ${currentLimit.retryAfterSeconds} detik.`
      );
      return;
    }

    if (channel === 'web' && !humanVerified) {
      setSubmitError('Harap centang konfirmasi pernyataan nasabah sebelum menerbitkan kode referensi.');
      return;
    }

    if (channel === 'wondr' && sendPaperless && !paperlessEmail.includes('@')) {
      setSubmitError('Masukkan alamat email yang valid untuk pengiriman bukti transaksi.');
      return;
    }

    onSubmitDraft(channel === 'wondr' && sendPaperless ? paperlessEmail.trim() : undefined);
  };

  return (
    <div className="mx-auto max-w-[1000px] bg-white px-4 py-8 sm:px-10 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1C1C1E] sm:text-[28px]">
            Konfirmasi Form
          </h1>
          <p className="mt-1 text-sm text-[#757575]">
            Periksa kembali daftar transaksi sebelum menerbitkan kode referensi{' '}
            <span className="font-mono font-bold text-[#005E6A]">{expectedPrefix}-XXXXXX</span>.
          </p>
        </div>
        <span className="rounded-full bg-[#EBFDFC] px-4 py-1.5 font-mono text-xs font-extrabold text-[#005E6A] ring-1 ring-[#3FD8D4]/70">
          {items.length} / {MAX_ITEMS_PER_BARCODE} Transaksi
        </span>
      </div>

      <div className="mt-5 space-y-6 rounded-[24px] border-0 bg-white p-0 sm:border-[2px] sm:border-[#EAEFF2] sm:p-12 sm:shadow-[0_8px_30px_rgba(0,94,106,0.04)]">
        {(showSmartNudge || hasSub10kOtr) && (
          <div className="rounded-2xl border border-[#3FD8D4]/60 bg-[#EBFDFC] p-4 text-xs text-[#1C1C1E]">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#FF8500]" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#005E6A]">Rekomendasi Kanal Digital BNI</p>
                {showSmartNudge && (
                  <p className="leading-relaxed text-[#1C1C1E]">
                    Daftar Anda berisi <strong>{items.length} transaksi</strong>. Untuk kebutuhan
                    transaksi kolektif di atas 5 slip atau <em>payroll</em> perusahaan, gunakan{' '}
                    <strong className="text-[#005E6A]">BNI Direct</strong> agar pemrosesan lebih
                    efisien dan terhindar dari potensi biaya layanan progresif cabang.
                  </p>
                )}
                {hasSub10kOtr && (
                  <p className="leading-relaxed text-[#1C1C1E]">
                    Kiriman valas di bawah ekuivalen <strong>USD 10.000</strong> juga dapat
                    dilakukan langsung melalui fitur{' '}
                    <strong className="text-[#FF8500]">wondr Multicurrency</strong>.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="divide-y divide-[#EAEFF2] rounded-2xl border border-[#EAEFF2]">
          {items.map((item, idx) => (
            <div key={item.id} className="p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3FD8D4] text-xs font-extrabold text-[#004650]">
                      {idx + 1}
                    </span>
                    <span className="rounded-md bg-[#EBFDFC] px-2 py-0.5 font-mono text-xs font-bold text-[#005E6A]">
                      {item.prefix}
                    </span>
                    <h3 className="text-[15px] font-bold text-[#1C1C1E]">{item.label}</h3>
                    {item.requiresUnderlyingLld && (
                      <span className="rounded-full bg-[#FFF4E8] px-2.5 py-0.5 text-[11px] font-bold text-[#FF8500]">
                        Dokumen Underlying &amp; LLD
                      </span>
                    )}
                  </div>

                  <div className="grid gap-x-6 gap-y-1 pl-0 text-xs text-[#757575] sm:grid-cols-2 sm:pl-8">
                    <p>
                      Tujuan:{' '}
                      <span className="font-mono font-bold text-[#1C1C1E]">
                        {item.targetAccountNo}
                      </span>
                    </p>
                    <p>
                      Penerima:{' '}
                      <strong className="text-[#1C1C1E]">
                        {channel === 'web'
                          ? maskAccountName(item.targetAccountName)
                          : item.targetAccountName}
                      </strong>
                    </p>
                    {item.vaBillerName && (
                      <p className="sm:col-span-2">
                        Instansi:{' '}
                        <span className="font-semibold text-[#005E6A]">{item.vaBillerName}</span>
                      </p>
                    )}
                    {item.warkatNumber && (
                      <p className="sm:col-span-2">
                        Nomor Warkat:{' '}
                        <span className="font-mono font-bold text-[#1C1C1E]">
                          {item.warkatNumber} ({item.warkatIssuerBank})
                        </span>
                      </p>
                    )}
                    <p className="sm:col-span-2">Berita: {item.notes}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="text-right">
                    <p className="font-mono text-base font-extrabold text-[#005E6A] tabular-nums">
                      {formatCurrency(item.nominal, item.currency)}
                    </p>
                    {item.currency !== 'IDR' && (
                      <p className="font-mono text-xs text-[#757575]">
                        ≈ {formatCurrency(item.nominalIdrEquivalent, 'IDR')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Luminous wondr Mint Total Card */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#3FD8D4] bg-gradient-to-r from-[#EBFDFC] via-[#DFFAF8] to-[#FFF4E8] px-6 py-4">
          <div>
            <p className="text-xs font-bold text-[#005E6A]">
              Total Nominal ({items.length} Transaksi)
            </p>
            <p className="mt-0.5 text-xs italic text-[#757575]">{toTerbilang(totalIdr, 'IDR')}</p>
          </div>
          <p className="font-mono text-2xl font-extrabold text-[#005E6A] tabular-nums">
            {formatCurrency(totalIdr, 'IDR')}
          </p>
        </div>

        {channel === 'wondr' && (
          <div className="rounded-2xl border border-[#3FD8D4]/50 bg-[#EBFDFC]/60 p-4">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Mail className="h-5 w-5 text-[#005E6A]" />
                <div>
                  <p className="text-sm font-bold text-[#1C1C1E]">
                    Kirim Bukti Transaksi ke Email (Paperless)
                  </p>
                  <p className="text-xs text-[#757575]">
                    Struk digital dikirim otomatis setelah transaksi diposting oleh Teller.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={sendPaperless}
                onChange={(e) => setSendPaperless(e.target.checked)}
                className="h-4 w-4 accent-[#FF8500]"
              />
            </label>
            {sendPaperless && (
              <input
                type="email"
                value={paperlessEmail}
                onChange={(e) => setPaperlessEmail(e.target.value)}
                className="mt-3 w-full rounded-xl border-[1.5px] border-[#3FD8D4] bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-3 focus:ring-[#3FD8D4]/25"
                placeholder="nama@email.com"
              />
            )}
          </div>
        )}

        <div className="space-y-3 rounded-2xl border border-[#EAEFF2] bg-[#F7F8FA] p-4 text-xs text-[#757575]">
          {channel === 'web' && (
            <label className="flex cursor-pointer items-start gap-2.5 text-sm font-medium text-[#1C1C1E]">
              <input
                type="checkbox"
                checked={humanVerified}
                onChange={(e) => {
                  setHumanVerified(e.target.checked);
                  setSubmitError('');
                }}
                className="mt-0.5 h-4 w-4 accent-[#FF8500]"
              />
              <span>
                Saya menyatakan data transaksi yang saya isi sudah benar dan bersedia diverifikasi
                oleh Teller di cabang.
              </span>
            </label>
          )}
          <div className="flex items-start gap-2 text-xs text-[#757575]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#005E6A]" />
            <span>
              Setelah diterbitkan, draf terkunci, berlaku selama <strong>1 jam</strong>, sekali
              pakai, dan belum mendebit saldo hingga diverifikasi Teller.
            </span>
          </div>
        </div>

        {(!rateLimit.allowed || submitError) && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {submitError ||
                `Batas pengiriman cepat tercapai. Silakan coba kembali dalam ${rateLimit.retryAfterSeconds} detik.`}
            </span>
          </div>
        )}

        {/* Action Buttons Row */}
        <div className="flex flex-wrap items-center gap-4 pt-2 sm:gap-5">
          <button
            type="button"
            disabled={atBarcodeLimit}
            onClick={handleTogglePicker}
            aria-expanded={showServicePicker}
            className={`inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-extrabold transition disabled:opacity-45 sm:w-auto sm:min-w-[230px] ${
              showServicePicker
                ? 'bg-[#EBFDFC] text-[#005E6A] ring-2 ring-[#3FD8D4]'
                : 'bg-[#3FD8D4] text-[#004650] shadow-[0_6px_18px_rgba(63,216,212,0.28)] hover:bg-[#2BC7C3]'
            }`}
          >
            <Plus className={`h-4 w-4 transition-transform ${showServicePicker ? 'rotate-45' : ''}`} />
            <span>Tambah Transaksi Lain</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                showServicePicker ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            disabled={!rateLimit.allowed || items.length === 0}
            onClick={handleConfirm}
            className="inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#FF8500] px-7 text-[15px] font-bold text-white shadow-[0_6px_18px_rgba(255,133,0,0.28)] transition hover:bg-[#E67600] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto sm:min-w-[230px]"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Buat Kode Referensi</span>
          </button>
        </div>

        {/* SMOOTH SLIDE-DOWN INLINE MINI SERVICE PICKER (Directly below without returning to Home!) */}
        <div
          ref={pickerRef}
          className={`grid transition-all duration-300 ease-out ${
            showServicePicker ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="mt-2 rounded-2xl border border-[#3FD8D4]/60 bg-gradient-to-b from-[#F5FEFD] to-white p-5">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#005E6A]">
                    Pilih Layanan Transaksi Tambahan
                  </p>
                  <p className="text-xs text-[#757575]">
                    Transaksi sebelumnya tetap tersimpan dalam daftar kode referensi ini.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowServicePicker(false);
                    setSelectedMiniCat(null);
                  }}
                  className="rounded-full bg-[#F2F4F7] p-1.5 text-[#757575] transition hover:bg-[#E6EAEF] hover:text-[#1C1C1E]"
                  aria-label="Tutup pilihan layanan"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* 5 Compact Mini Cards — Symmetrical 2+2+Full-Width on Mobile, 5-Column Row on Desktop */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 sm:gap-3">
                {MINI_CATEGORIES.map((cat, idx) => {
                  const Icon = cat.icon;
                  const isActive = selectedMiniCat === cat.id;
                  const isFifth = idx === 4;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleMiniCategoryClick(cat.id)}
                      className={`group flex items-center rounded-2xl border bg-white px-3 py-3 text-center transition-all duration-150 active:scale-[0.97] ${
                        isFifth
                          ? 'col-span-2 flex-row justify-center gap-3 sm:col-span-1 sm:flex-col sm:gap-0 sm:px-2.5 sm:py-3.5'
                          : 'flex-col sm:px-2.5 sm:py-3.5'
                      } ${
                        isActive
                          ? 'border-[#3FD8D4] bg-[#EBFDFC]/50 shadow-[0_6px_18px_rgba(63,216,212,0.2)] ring-2 ring-[#3FD8D4]'
                          : 'border-[#EAEFF2] hover:-translate-y-0.5 hover:border-[#3FD8D4] hover:shadow-sm'
                      }`}
                    >
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform group-hover:scale-105 sm:mb-2.5 sm:h-12 sm:w-12 ${
                          isFifth ? 'mb-0' : 'mb-2'
                        } ${cat.bubbleBg} ${cat.iconColor}`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.9} />
                      </div>
                      <span className="text-[12.5px] font-bold leading-tight text-[#1C1C1E] sm:text-[12px]">
                        {cat.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Inline Sub-Service Pills (slides open smoothly when selecting Tunai / Transfer / Warkat / Valas) */}
              {selectedMiniCat && (
                <div className="mt-4 border-t border-[#EAEFF2] pt-4">
                  <p className="mb-2.5 text-xs font-bold text-[#757575]">
                    {SUB_OPTIONS[selectedMiniCat].title}:
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {SUB_OPTIONS[selectedMiniCat].items.map((sub) => {
                      const SubIcon = sub.icon;
                      return (
                        <button
                          key={sub.label}
                          type="button"
                          onClick={() => onSelectNextService(sub.selection)}
                          className="flex items-center gap-3 rounded-xl border border-[#EAEFF2] bg-white px-4 py-3 text-left transition hover:border-[#3FD8D4] hover:bg-[#EBFDFC]/70"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EBFDFC] text-[#005E6A]">
                            <SubIcon className="h-4 w-4" strokeWidth={1.9} />
                          </div>
                          <span className="text-sm font-bold text-[#1C1C1E]">{sub.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
