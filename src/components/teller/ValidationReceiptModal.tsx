import React from 'react';
import { X, Printer, CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { ReferenceBatch, TransactionItem } from '../../types/ebranch';
import { DEMO_TELLER } from '../../data/dummyData';
import { formatCurrency, formatTimestampId, toTerbilang } from '../../utils/formatters';

interface ValidationReceiptModalProps {
  batch: ReferenceBatch | null;
  item: TransactionItem | null;
  isReprint?: boolean;
  onClose: () => void;
}

export const ValidationReceiptModal: React.FC<ValidationReceiptModalProps> = ({
  batch,
  item,
  isReprint = false,
  onClose,
}) => {
  if (!batch || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-[26px] bg-white shadow-2xl ring-1 ring-[#EAEFF2]">
        <div className="flex items-center justify-between border-b border-[#EAEFF2] bg-gradient-to-r from-[#EBFDFC] via-white to-[#FFF4E8] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3FD8D4] text-[#004650]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-[#1C1C1E]">
                {isReprint
                  ? 'Cetak Ulang Bukti Validasi (Inquiry 9007)'
                  : 'Bukti Validasi Transaksi ICONs'}
              </h2>
              <p className="text-[11px] text-[#757575]">
                {DEMO_TELLER.branchName} • {DEMO_TELLER.terminalId}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#F2F4F7] p-1.5 text-[#757575] hover:bg-[#E6EAEF]"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="print-area rounded-xl border-2 border-dashed border-slate-300 bg-[#FBFDFE] p-5 font-mono text-xs text-slate-800">
            <div className="border-b border-dashed border-slate-300 pb-3 text-center">
              <img
                src="/logo-bni.png"
                alt="BNI"
                className="mx-auto mb-2 h-6 w-auto object-contain"
              />
              <p className="text-sm font-extrabold tracking-wide text-[#005E6A]">
                PT BANK NEGARA INDONESIA (PERSERO) TBK
              </p>
              <p className="text-[11px] font-bold text-slate-600">
                {DEMO_TELLER.branchName} — DIGI BRANCH VALIDATION
              </p>
              {isReprint && (
                <span className="mt-1.5 inline-block rounded bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                  *** COPY / CETAK ULANG VALIDASI — TERKONFIRMASI INQUIRY 9007 ***
                </span>
              )}
            </div>

            <div className="mt-3 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">TANGGAL / JAM</span>
                <span className="font-bold">
                  {formatTimestampId(item.postedAt ?? new Date().toISOString())}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">NO. REF DIGI BRANCH</span>
                <span className="font-bold text-[#005E6A]">{batch.referenceCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">NO. VALIDASI ICONS</span>
                <span className="font-bold">{item.postingRefNumber ?? 'ICN-000001'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">TELLER / TERMINAL</span>
                <span className="font-bold">
                  {DEMO_TELLER.tellerId} / {DEMO_TELLER.terminalId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">KANAL ASAL</span>
                <span className="font-bold uppercase">{batch.channel}</span>
              </div>
            </div>

            <div className="my-3 space-y-1.5 border-t border-dashed border-slate-300 pt-3">
              <div className="flex justify-between">
                <span className="text-slate-500">JENIS TRANSAKSI</span>
                <span className="font-bold">
                  [{item.prefix}] {item.label}
                </span>
              </div>
              {item.vaBillerName && (
                <div className="flex justify-between">
                  <span className="text-slate-500">BILLER VA</span>
                  <span className="text-right font-bold">{item.vaBillerName}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">REK / VA TUJUAN</span>
                <span className="font-bold">{item.targetAccountNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">NAMA PENERIMA</span>
                <span className="text-right font-bold">{item.targetAccountName}</span>
              </div>
              <div className="flex justify-between pt-1 text-sm">
                <span className="font-bold text-slate-600">NOMINAL</span>
                <span className="font-extrabold text-[#005E6A]">
                  {formatCurrency(item.nominal, item.currency)}
                </span>
              </div>
              <p className="text-[10px] italic text-slate-500">
                Terbilang: {toTerbilang(item.nominal, item.currency)}
              </p>
              <div className="flex justify-between pt-1">
                <span className="text-slate-500">STATUS CORE</span>
                <span className="font-extrabold text-emerald-700">TERPOSTING / SUKSES</span>
              </div>
            </div>

            {item.correctionLog && item.correctionLog.length > 0 && (
              <div className="mt-2 rounded bg-amber-50 p-2 text-[10px] text-amber-900">
                OTO SUPER: {item.correctionLog[item.correctionLog.length - 1].supervisorId} —{' '}
                {item.correctionLog[item.correctionLog.length - 1].reason}
              </div>
            )}

            <div className="mt-3 border-t border-dashed border-slate-300 pt-2.5 text-center text-[10px] text-slate-500">
              digi branch BNI • Simpan resi ini sebagai bukti transaksi yang sah.
            </div>
          </div>

          {batch.paperlessEmail && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#EFFAF9] px-3.5 py-2.5 text-xs font-semibold text-[#005E6A]">
              <Mail className="h-4 w-4 text-[#00A89D]" />
              <span>
                Salinan bukti digital telah dikirim ke <strong>{batch.paperlessEmail}</strong>
              </span>
            </div>
          )}

          {item.vaInquiry9007ConfirmedPaid && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Terverifikasi melalui Inquiry 9007 tanpa posting ulang.</span>
            </div>
          )}

          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-[44px] rounded-full bg-[#F4F5F6] px-6 text-xs font-semibold text-[#005E6A] hover:bg-[#E7ECEE]"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-[44px] items-center gap-1.5 rounded-full bg-[#3FD8D4] px-6 text-xs font-extrabold text-[#004650] shadow-[0_4px_12px_rgba(63,216,212,0.3)] hover:bg-[#2BC7C3]"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak Struk</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
