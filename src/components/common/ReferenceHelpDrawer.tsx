import React, { useState } from 'react';
import { X, Copy, Check, Building2, CreditCard, ShieldCheck, RotateCcw } from 'lucide-react';
import {
  DEMO_SUPERVISOR,
  DUMMY_BNI_ACCOUNTS,
  DUMMY_VIRTUAL_ACCOUNTS,
} from '../../data/dummyData';
import { formatCurrency } from '../../utils/formatters';

interface ReferenceHelpDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onResetSession: () => void;
}

export const ReferenceHelpDrawer: React.FC<ReferenceHelpDrawerProps> = ({
  isOpen,
  onClose,
  onResetSession,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyVal = (val: string, key: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] rounded-b-none bg-white pb-safe shadow-2xl ring-1 ring-[#E8ECEF] sm:rounded-[24px] sm:pb-0">
        <div className="relative overflow-hidden border-b border-[#E8ECEF] bg-gradient-to-r from-[#EBFDFC] via-white to-[#FFF4E8] px-5 pt-3 pb-4 sm:px-6 sm:py-4">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#005E6A]/20 sm:hidden" />
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[#1C1C1E]">
                Panduan Layanan <span className="text-[#FF8500]">digi</span>
                <span className="text-[#005E6A]">branch</span> BNI
              </h2>
              <p className="text-xs text-[#757575]">
                Ketentuan transaksi cabang &amp; direktori rekening terdaftar
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#F7F8FA] p-2 text-[#757575] ring-1 ring-[#E8ECEF] hover:bg-white hover:text-[#1C1C1E]"
              aria-label="Tutup"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-5 overflow-y-auto p-6 text-xs text-[#757575]">
          <div className="rounded-2xl border border-[#3FD8D4]/50 bg-[#EBFDFC] p-4 text-[#005E6A]">
            <p className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="h-4 w-4 text-[#005E6A]" />
              Ketentuan Layanan Transaksi Cabang
            </p>
            <ul className="mt-2 space-y-1 text-[12px] leading-relaxed text-[#1C1C1E]">
              <li>• Maksimal <strong>50 transaksi</strong> dalam satu kode referensi/barcode, berlaku <strong>1 jam</strong> &amp; sekali pakai.</li>
              <li>• Pengisian e-Form hanya membentuk draf terkunci; pemrosesan saldo dilakukan oleh Teller setelah verifikasi.</li>
              <li>• Pengambilan nomor antrean fisik di cabang tetap berjalan seperti biasa.</li>
            </ul>
          </div>

          <section>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#005E6A]">
              <Building2 className="h-4 w-4 text-[#3FD8D4]" />
              Direktori Rekening BNI Terdaftar
            </h3>
            <div className="overflow-hidden rounded-2xl border border-[#E8ECEF]">
              <table className="w-full text-left">
                <thead className="bg-[#F7F8FA] text-[11px] text-[#757575]">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">No. Rekening</th>
                    <th className="px-3.5 py-2.5 font-semibold">Nama Pemilik</th>
                    <th className="px-3.5 py-2.5 font-semibold">Produk</th>
                    <th className="px-3.5 py-2.5 text-right font-semibold">Salin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F2F5]">
                  {DUMMY_BNI_ACCOUNTS.map((acc) => (
                    <tr key={acc.accountNo} className="hover:bg-[#EBFDFC]/40">
                      <td className="px-3.5 py-2.5 font-mono font-bold text-[#005E6A]">
                        {acc.accountNo}
                      </td>
                      <td className="px-3.5 py-2.5 font-medium text-[#1C1C1E]">{acc.holderName}</td>
                      <td className="px-3.5 py-2.5 text-[#757575]">{acc.accountType}</td>
                      <td className="px-3.5 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => copyVal(acc.accountNo, acc.accountNo)}
                          className="rounded-full border border-[#E8ECEF] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1C1C1E] hover:border-[#3FD8D4]"
                        >
                          {copiedKey === acc.accountNo ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#005E6A]">
              <CreditCard className="h-4 w-4 text-[#FF8500]" />
              Direktori Nomor Virtual Account (VA)
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {DUMMY_VIRTUAL_ACCOUNTS.map((va) => (
                <div
                  key={va.vaNumber}
                  className="flex items-start justify-between rounded-2xl border border-[#E8ECEF] p-3.5"
                >
                  <div className="min-w-0">
                    <p className="font-mono font-bold text-[#005E6A]">{va.vaNumber}</p>
                    <p className="mt-0.5 font-semibold text-[#1C1C1E]">{va.billerName}</p>
                    <p className="truncate text-[11px] text-[#757575]">{va.customerName}</p>
                    {va.defaultAmount && (
                      <p className="mt-0.5 font-mono text-[11px] font-bold text-[#FF8500]">
                        {formatCurrency(va.defaultAmount)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => copyVal(va.vaNumber, va.vaNumber)}
                    className="ml-2 rounded-full border border-[#E8ECEF] bg-white p-1.5 text-[#757575] hover:border-[#3FD8D4] hover:text-[#005E6A]"
                  >
                    {copiedKey === va.vaNumber ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7F8FA] p-4 ring-1 ring-[#E8ECEF]">
            <div className="space-y-0.5 text-[11px] text-[#757575]">
              <p>
                Akses Penyelia (Oto Super):{' '}
                <span className="font-mono font-bold text-[#005E6A]">{DEMO_SUPERVISOR.userId}</span> •
                PIN <span className="font-mono font-bold text-[#FF8500]">{DEMO_SUPERVISOR.pin}</span>
              </p>
              <p>
                PIN Akses wondr: <span className="font-mono font-bold text-[#005E6A]">123456</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onResetSession();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[11px] font-bold text-[#005E6A] ring-1 ring-[#E8ECEF] hover:border-[#3FD8D4] hover:bg-[#EBFDFC]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Muat Ulang Data Awal</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
