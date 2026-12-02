import React, { useEffect, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Download,
  Printer,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { ReferenceBatch } from '../../types/ebranch';
import { Barcode1D } from '../common/Barcode1D';
import {
  formatCurrency,
  formatRemainingTime,
  formatTimestampId,
  maskAccountName,
} from '../../utils/formatters';
import { downloadReferenceCardPng } from '../../utils/cardExporter';

interface ReferenceCodeCardProps {
  batch: ReferenceBatch;
  onCreateNew: () => void;
}

export const ReferenceCodeCard: React.FC<ReferenceCodeCardProps> = ({ batch, onCreateNew }) => {
  const qrContainerRef = useRef<HTMLDivElement>(null);
  const [nowMs, setNowMs] = useState(Date.now());
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const validity = formatRemainingTime(batch.expiresAt, nowMs);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(batch.referenceCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadPng = () => {
    const qrCanvas = qrContainerRef.current?.querySelector('canvas') ?? null;
    downloadReferenceCardPng(batch, qrCanvas);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <div className="mx-auto max-w-[1000px] bg-white px-4 py-8 sm:px-10 sm:py-10">
      <h1 className="text-2xl font-extrabold tracking-tight text-[#1C1C1E] sm:text-[28px]">
        Ringkasan Transaksi
      </h1>

      <div className="mt-5 rounded-[24px] border-0 bg-white p-0 sm:border-[2px] sm:border-[#EAEFF2] sm:p-12 sm:shadow-[0_8px_30px_rgba(0,94,106,0.04)]">
        <div className="print-area flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EBFDFC] px-4 py-1.5 text-xs font-bold text-[#005E6A] ring-1 ring-[#3FD8D4]">
            <CheckCircle2 className="h-4 w-4 text-[#005E6A]" />
            <span>Kode Referensi Berhasil Dibuat</span>
          </div>

          <p className="mt-3 max-w-md text-sm text-[#757575]">
            Simpan kode ini dan ambil nomor antrean fisik di cabang. Tunjukkan kode referensi atau
            QR/Barcode kepada Teller saat giliran Anda dipanggil.
          </p>

          {/* Reference Code Pill Box */}
          <div className="mt-5 flex max-w-full items-center gap-2.5 rounded-2xl border-2 border-[#3FD8D4] bg-gradient-to-r from-[#EBFDFC] to-[#F4FEFD] px-5 py-3.5 sm:mt-6 sm:gap-3 sm:px-7 sm:py-4">
            <span className="font-mono text-[26px] font-extrabold tracking-wider text-[#005E6A] sm:text-4xl">
              {batch.referenceCode}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="shrink-0 rounded-full bg-white p-2 text-[#005E6A] shadow-xs ring-1 ring-[#3FD8D4]/70 transition active:scale-95 hover:bg-[#3FD8D4]/20"
              title="Salin kode referensi"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>

          <div
            className={`mt-3.5 inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-xs font-bold ${
              validity.isExpired
                ? 'bg-rose-100 text-rose-700'
                : 'bg-[#FFF4E8] text-[#C96600] ring-1 ring-[#FF8500]/40'
            }`}
          >
            <Clock className="h-3.5 w-3.5 text-[#FF8500]" />
            <span>
              {validity.isExpired
                ? 'Kode telah kedaluwarsa — silakan buat transaksi baru'
                : `Sekali pakai • Berlaku 1 jam (sisa ${validity.label})`}
            </span>
          </div>

          <div className="mt-7 flex flex-col items-center">
            <div
              ref={qrContainerRef}
              className="rounded-2xl border border-[#EAEFF2] bg-white p-4 shadow-xs"
            >
              <QRCodeCanvas
                value={`DIGIBRANCH-BNI|${batch.referenceCode}|${batch.channel}|${batch.items.length}`}
                size={188}
                level="M"
                fgColor="#005E6A"
                bgColor="#FFFFFF"
              />
            </div>

            <div className="mt-5 w-full max-w-[270px] border-t border-dashed border-[#EAEFF2] pt-4">
              <Barcode1D value={batch.referenceCode} height={42} />
            </div>
          </div>

          {batch.paperlessEmail && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#EBFDFC] px-4 py-1.5 text-xs font-semibold text-[#005E6A]">
              <Mail className="h-3.5 w-3.5 text-[#005E6A]" />
              <span>Bukti transaksi paperless akan dikirim ke {batch.paperlessEmail}</span>
            </div>
          )}

          <div className="mt-8 w-full rounded-2xl border border-[#EAEFF2] text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEFF2] bg-[#F7F8FA] px-5 py-3 text-xs font-bold text-[#005E6A]">
              <span>Detail Transaksi ({batch.items.length} Item)</span>
              <span className="font-medium text-[#757575]">
                Dibuat: {formatTimestampId(batch.createdAt)}
              </span>
            </div>
            <div className="divide-y divide-[#EAEFF2]">
              {batch.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#1C1C1E]">
                      {idx + 1}. [{item.prefix}] {item.label}
                    </p>
                    <p className="text-xs text-[#757575]">
                      {item.targetAccountNo} •{' '}
                      {batch.channel === 'web'
                        ? maskAccountName(item.targetAccountName)
                        : item.targetAccountName}
                    </p>
                  </div>
                  <span className="font-mono font-extrabold text-[#005E6A] tabular-nums">
                    {formatCurrency(item.nominal, item.currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-xs text-[#757575]">
            <ShieldCheck className="h-4 w-4 text-[#005E6A]" />
            <span>Draf ini belum memotong saldo sampai diverifikasi oleh Teller di loket.</span>
          </p>
        </div>

        {/* Clean wondr Pill Actions — Mobile Full-Width Stack + Side-by-Side Secondary */}
        <div className="mt-8 grid grid-cols-2 gap-3 border-t border-[#EAEFF2] pt-7 sm:mt-9 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-4 sm:pt-8">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="col-span-2 inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-[#3FD8D4] px-6 text-[15px] font-extrabold text-[#004650] shadow-[0_6px_18px_rgba(63,216,212,0.3)] transition active:scale-[0.98] hover:bg-[#2BC7C3] sm:min-w-[190px]"
          >
            {downloaded ? (
              <>
                <Check className="h-4 w-4" />
                <span>Tersimpan</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>Simpan Gambar</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-[50px] items-center justify-center gap-2 rounded-full bg-[#F2F4F7] px-4 text-[14px] font-bold text-[#1C1C1E] transition active:scale-[0.98] hover:bg-[#E6EAEF] sm:h-[52px] sm:min-w-[140px] sm:px-6 sm:text-[15px]"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak</span>
          </button>

          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex h-[50px] items-center justify-center gap-2 rounded-full bg-[#FF8500] px-4 text-[14px] font-bold text-white shadow-[0_6px_18px_rgba(255,133,0,0.28)] transition active:scale-[0.98] hover:bg-[#E67600] sm:h-[52px] sm:min-w-[180px] sm:px-6 sm:text-[15px]"
          >
            <span>Transaksi Baru</span>
          </button>
        </div>
      </div>
    </div>
  );
};
