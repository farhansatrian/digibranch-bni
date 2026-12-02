import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  QrCode,
  Clock,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Layers,
  AlertCircle,
  Wifi,
  UserCheck,
  X,
  ScanLine,
} from 'lucide-react';
import { AppMode, ReferenceBatch, TransactionItem } from '../../types/ebranch';
import { DEMO_TELLER } from '../../data/dummyData';
import { useEBranch } from '../../store/ebranchStore';
import { formatCurrency, formatRemainingTime, formatTimestampId } from '../../utils/formatters';
import { BrandHeaderBar } from '../common/BrandHeaderBar';
import { IconsDetailForm } from './IconsDetailForm';
import { ValidationReceiptModal } from './ValidationReceiptModal';
import { QueueCallerWidget } from './QueueCallerWidget';

interface TellerWorkstationProps {
  onSwitchMode: (mode: AppMode) => void;
  onOpenHelp: () => void;
}

export const TellerWorkstation: React.FC<TellerWorkstationProps> = ({
  onSwitchMode,
  onOpenHelp,
}) => {
  const { batches, getBatchByCode } = useEBranch();

  const [searchInput, setSearchInput] = useState('');
  const [activeRefCode, setActiveRefCode] = useState<string | null>(
    () => batches[0]?.referenceCode ?? null
  );
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [searchError, setSearchError] = useState('');
  const [showQrScannerModal, setShowQrScannerModal] = useState(false);

  const [receiptState, setReceiptState] = useState<{
    item: TransactionItem | null;
    isReprint: boolean;
  }>({ item: null, isReprint: false });

  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeBatch: ReferenceBatch | undefined = useMemo(
    () => (activeRefCode ? getBatchByCode(activeRefCode) : undefined),
    [activeRefCode, getBatchByCode]
  );

  useEffect(() => {
    if (!activeBatch) {
      setSelectedItemId(null);
      return;
    }
    const stillExists = activeBatch.items.some((i) => i.id === selectedItemId);
    if (!stillExists) {
      const firstPending = activeBatch.items.find((i) => i.status === 'menunggu');
      setSelectedItemId(firstPending?.id ?? activeBatch.items[0]?.id ?? null);
    }
  }, [activeBatch, selectedItemId]);

  const selectedItem = activeBatch?.items.find((i) => i.id === selectedItemId) ?? null;

  const handleLookup = (e?: React.FormEvent, directCode?: string) => {
    if (e) e.preventDefault();
    const code = (directCode ?? searchInput).trim().toUpperCase();
    if (!code) {
      setSearchError('Masukkan kode referensi nasabah.');
      return;
    }
    const found = getBatchByCode(code);
    if (!found) {
      setSearchError(`Kode referensi "${code}" tidak ditemukan.`);
      setActiveRefCode(null);
      return;
    }
    setSearchError('');
    setSearchInput(found.referenceCode);
    setActiveRefCode(found.referenceCode);
    const firstPending = found.items.find((i) => i.status === 'menunggu');
    setSelectedItemId(firstPending?.id ?? found.items[0]?.id ?? null);
  };

  const batchValidity = activeBatch
    ? formatRemainingTime(activeBatch.expiresAt, nowMs)
    : null;
  const isBatchExpired = Boolean(
    batchValidity?.isExpired && activeBatch?.items.every((i) => i.status === 'menunggu')
  );

  const completedCount = activeBatch
    ? activeBatch.items.filter((i) => i.status === 'selesai').length
    : 0;
  const rejectedCount = activeBatch
    ? activeBatch.items.filter((i) => i.status === 'ditolak').length
    : 0;

  return (
    <div className="min-h-screen bg-[#F6F8F9]">
      <BrandHeaderBar
        mode="teller"
        channel="web"
        onLogoClick={() => onSwitchMode('customer')}
        onModeChange={onSwitchMode}
        onOpenWondrLogin={() => {}}
        onWondrLogout={() => {}}
        onOpenHelp={onOpenHelp}
      />

      {/* Clean Workstation Sub-bar */}
      <div className="border-b border-[#E4E6E9] bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs sm:px-8">
          <div className="flex flex-wrap items-center gap-3 text-slate-600">
            <span className="font-bold text-[#005E6A]">Portal Teller ICONs</span>
            <span className="text-slate-300">|</span>
            <span>{DEMO_TELLER.branchName}</span>
            <span className="text-slate-300">|</span>
            <span>
              Teller: <strong className="text-[#062B30]">{DEMO_TELLER.tellerId}</strong> ({DEMO_TELLER.tellerName})
            </span>
            <span className="hidden text-slate-300 md:inline">|</span>
            <span className="hidden font-mono text-slate-500 md:inline">{DEMO_TELLER.terminalId}</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
            <Wifi className="h-3.5 w-3.5" />
            Host ICONs Terhubung
          </span>
        </div>
      </div>

      {/* Main 2-Column Workstation Layout */}
      <div className="mx-auto max-w-[1400px] px-4 py-6 pb-12 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT SIDEBAR */}
          <div className="space-y-5 lg:col-span-4 xl:col-span-3">
            {/* Reference Code Lookup */}
            <div className="rounded-2xl border border-[#E4E6E9] bg-white p-5">
              <h2 className="text-sm font-bold text-[#005E6A]">Panggil Kode Referensi</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Ketik kode referensi dari nasabah atau pindai QR/Barcode.
              </p>

              <form onSubmit={(e) => handleLookup(e)} className="mt-3.5 space-y-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => {
                      setSearchInput(e.target.value.toUpperCase());
                      setSearchError('');
                    }}
                    placeholder="Masukkan kode referensi"
                    className="w-full rounded-lg border border-[#00727A] py-2.5 pl-10 pr-3 font-mono text-sm font-bold uppercase tracking-wider text-[#005E6A] focus:border-[#00A89D] focus:outline-none focus:ring-2 focus:ring-[#71DBD4]/35"
                  />
                </div>

                {searchError && (
                  <p className="flex items-start gap-1.5 text-xs font-semibold text-rose-600">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{searchError}</span>
                  </p>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="submit"
                    className="col-span-2 rounded-full bg-[#3FD8D4] px-4 py-2.5 text-xs font-extrabold text-[#004650] shadow-[0_4px_12px_rgba(63,216,212,0.3)] transition hover:bg-[#2BC7C3]"
                  >
                    Panggil Data
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQrScannerModal(true)}
                    className="flex items-center justify-center gap-1 rounded-full bg-[#FFF4E8] px-3 py-2.5 text-xs font-bold text-[#FF8500] ring-1 ring-[#FF8500]/40 transition hover:bg-[#FF8500]/15"
                    title="Pindai QR / Barcode"
                  >
                    <QrCode className="h-4 w-4" />
                    <span>Scan</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Docked Queue Caller Widget */}
            <QueueCallerWidget />

            {/* Incoming Reference Codes */}
            <div className="rounded-2xl border border-[#E4E6E9] bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#005E6A]">
                  Daftar Kode Masuk ({batches.length})
                </h3>
              </div>

              <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                {batches.map((b) => {
                  const isSelected = b.referenceCode === activeBatch?.referenceCode;
                  const done = b.items.filter((i) => i.status === 'selesai').length;
                  const total = b.items.length;
                  const sumIdr = b.items.reduce((s, i) => s + i.nominalIdrEquivalent, 0);

                  return (
                    <button
                      key={b.referenceCode}
                      type="button"
                      onClick={() => handleLookup(undefined, b.referenceCode)}
                      className={`w-full rounded-2xl border p-3.5 text-left transition ${
                        isSelected
                          ? 'border-[#3FD8D4] bg-[#EBFDFC] ring-1 ring-[#3FD8D4]'
                          : 'border-[#EAEFF2] bg-white hover:border-[#3FD8D4]/70 hover:bg-[#F7F8FA]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-[#005E6A]">
                          {b.referenceCode}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            b.status === 'selesai'
                              ? 'bg-emerald-100 text-emerald-800'
                              : b.status === 'ditolak'
                                ? 'bg-rose-100 text-rose-800'
                                : b.status === 'sebagian_diproses'
                                  ? 'bg-sky-100 text-sky-800'
                                  : 'bg-[#EFFAF9] text-[#005E6A]'
                          }`}
                        >
                          {b.status === 'sebagian_diproses' ? `${done}/${total}` : b.status}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center justify-between text-[11px]">
                        <span className="truncate font-medium text-slate-700">
                          {total > 1 ? `${total} Transaksi` : b.items[0]?.label}
                        </span>
                        <span className="ml-2 shrink-0 rounded bg-[#F4F5F6] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                          {b.channel}
                        </span>
                      </div>

                      <p className="mt-1 font-mono text-xs font-bold text-[#062B30]">
                        {formatCurrency(sumIdr, 'IDR')}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT MAIN WORKSPACE */}
          <div className="space-y-5 lg:col-span-8 xl:col-span-9">
            {!activeBatch ? (
              <div className="flex min-h-[460px] flex-col items-center justify-center rounded-2xl border border-[#E4E6E9] bg-white p-10 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EFFAF9] text-[#005E6A]">
                  <Search className="h-7 w-7" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#005E6A]">
                  Menunggu Kode Referensi Nasabah
                </h2>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                  Masukkan kode referensi dari nasabah, pindai QR/Barcode, atau pilih dari daftar
                  kode masuk di sebelah kiri untuk memulai verifikasi.
                </p>
              </div>
            ) : (
              <>
                {/* Origin Channel & Identity Banner */}
                <div
                  className={`rounded-[22px] border p-4 sm:p-5 ${
                    activeBatch.channel === 'web'
                      ? 'border-[#FF8500]/40 bg-[#FFF5EB] text-[#1C1C1E]'
                      : 'border-[#3FD8D4]/70 bg-[#EBFDFC] text-[#1C1C1E]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                          activeBatch.channel === 'web'
                            ? 'bg-[#FF8500] text-white'
                            : 'bg-[#3FD8D4] text-[#004650]'
                        }`}
                      >
                        {activeBatch.channel === 'web' ? (
                          <ShieldAlert className="h-5 w-5" />
                        ) : (
                          <UserCheck className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-base font-extrabold text-[#005E6A]">
                            {activeBatch.referenceCode}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                              activeBatch.channel === 'web'
                                ? 'bg-amber-200 text-amber-950'
                                : 'bg-[#005E6A] text-white'
                            }`}
                          >
                            Kanal: {activeBatch.channel === 'web' ? 'Web Tanpa Login' : 'wondr'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed">
                          {activeBatch.channel === 'web' ? (
                            <>
                              <strong>Wajib Pemeriksaan Identitas Fisik:</strong> Periksa e-KTP /
                              Kartu Debit / Buku Tabungan nasabah sebelum posting ke Core.
                            </>
                          ) : (
                            <>
                              <strong>Terverifikasi Akun wondr ({activeBatch.wondrCustomerName}):</strong>{' '}
                              Identitas terikat ke akun nasabah.
                              {activeBatch.paperlessEmail &&
                                ` Pengiriman resi email aktif (${activeBatch.paperlessEmail}).`}
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[11px] font-bold ${
                          isBatchExpired
                            ? 'bg-rose-600 text-white'
                            : 'bg-white text-[#005E6A] ring-1 ring-slate-200'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        {activeBatch.status === 'selesai'
                          ? 'Selesai Diproses'
                          : batchValidity?.label}
                      </span>
                      <span className="text-[11px] opacity-75">
                        {formatTimestampId(activeBatch.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Multiple Transaction Table */}
                {activeBatch.items.length > 1 && (
                  <div className="overflow-hidden rounded-2xl border border-[#E4E6E9] bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E6E9] bg-[#F8FAFB] px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Layers className="h-4 w-4 text-[#005E6A]" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#005E6A]">
                          Daftar Transaksi ({activeBatch.items.length} Item)
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <span className="text-emerald-700">{completedCount} Selesai</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-rose-700">{rejectedCount} Ditolak</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-amber-700">
                          {activeBatch.items.length - completedCount - rejectedCount} Menunggu
                        </span>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-[#E4E6E9] text-slate-500">
                          <tr>
                            <th className="px-5 py-2.5 font-semibold">#</th>
                            <th className="px-5 py-2.5 font-semibold">Jenis Transaksi</th>
                            <th className="px-5 py-2.5 font-semibold">Tujuan</th>
                            <th className="px-5 py-2.5 text-right font-semibold">Nominal</th>
                            <th className="px-5 py-2.5 text-center font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4E6E9]">
                          {activeBatch.items.map((tx, idx) => {
                            const isCurrent = tx.id === selectedItemId;
                            return (
                              <tr
                                key={tx.id}
                                onClick={() => setSelectedItemId(tx.id)}
                                className={`cursor-pointer transition ${
                                  isCurrent ? 'bg-[#EFFAF9]' : 'hover:bg-slate-50'
                                }`}
                              >
                                <td className="px-5 py-3 font-mono font-semibold text-slate-500">
                                  {idx + 1}
                                </td>
                                <td className="px-5 py-3">
                                  <div className="flex items-center gap-2">
                                    <span className="rounded bg-[#F4F5F6] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#005E6A]">
                                      {tx.prefix}
                                    </span>
                                    <span className="font-semibold text-[#062B30]">{tx.label}</span>
                                  </div>
                                </td>
                                <td className="px-5 py-3">
                                  <p className="font-semibold text-[#062B30]">
                                    {tx.targetAccountName}
                                  </p>
                                  <p className="font-mono text-[11px] text-slate-500">
                                    {tx.targetAccountNo}
                                  </p>
                                </td>
                                <td className="px-5 py-3 text-right font-mono font-bold text-[#005E6A] tabular-nums">
                                  {formatCurrency(tx.nominal, tx.currency)}
                                </td>
                                <td className="px-5 py-3 text-center">
                                  {tx.status === 'menunggu' && (
                                    <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                                      Menunggu
                                    </span>
                                  )}
                                  {tx.status === 'selesai' && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                                      <CheckCircle2 className="h-3 w-3" /> Selesai
                                    </span>
                                  )}
                                  {tx.status === 'ditolak' && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold text-rose-800">
                                      <XCircle className="h-3 w-3" /> Ditolak
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {selectedItem && (
                  <IconsDetailForm
                    batch={activeBatch}
                    item={selectedItem}
                    isBatchExpired={isBatchExpired}
                    onOpenReceipt={(item, isReprint = false) =>
                      setReceiptState({ item, isReprint })
                    }
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* QR / Barcode Scanner Modal */}
      {showQrScannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-center justify-between bg-[#005E6A] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <ScanLine className="h-5 w-5 text-[#71DBD4]" />
                <div>
                  <h3 className="text-sm font-bold">Pemindai QR / Barcode</h3>
                  <p className="text-[11px] text-teal-100">
                    Arahkan barcode nasabah atau pilih kode aktif
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowQrScannerModal(false)}
                className="rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 p-5">
              <div className="flex h-24 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#00A89D] bg-slate-900 text-center">
                <div className="h-0.5 w-3/4 animate-pulse bg-[#71DBD4]" />
                <p className="mt-2 text-xs font-semibold text-[#71DBD4]">Pemindai Aktif</p>
              </div>

              <div className="max-h-60 space-y-2 overflow-y-auto">
                {batches.map((b) => (
                  <button
                    key={b.referenceCode}
                    type="button"
                    onClick={() => {
                      handleLookup(undefined, b.referenceCode);
                      setShowQrScannerModal(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-[#E4E6E9] px-4 py-2.5 text-left transition hover:border-[#00A89D] hover:bg-[#EFFAF9]"
                  >
                    <div>
                      <p className="font-mono text-sm font-bold text-[#005E6A]">
                        {b.referenceCode}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {b.items.length} item • Kanal {b.channel}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#005E6A] px-3 py-1 text-[11px] font-bold text-white">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Pilih
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <ValidationReceiptModal
        batch={activeBatch ?? null}
        item={receiptState.item}
        isReprint={receiptState.isReprint}
        onClose={() => setReceiptState({ item: null, isReprint: false })}
      />
    </div>
  );
};
