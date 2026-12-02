import React, { useState } from 'react';
import { X, ShieldAlert, KeyRound, LockOpen, AlertCircle } from 'lucide-react';
import { DEMO_SUPERVISOR } from '../../data/dummyData';

interface SupervisorAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthorized: (payload: { supervisorId: string; supervisorName: string; reason: string }) => void;
}

export const SupervisorAuthModal: React.FC<SupervisorAuthModalProps> = ({
  isOpen,
  onClose,
  onAuthorized,
}) => {
  const [userId, setUserId] = useState(DEMO_SUPERVISOR.userId);
  const [pin, setPin] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (userId.trim().toUpperCase() !== DEMO_SUPERVISOR.userId) {
      setError('User ID Penyelia tidak terdaftar pada cabang ini.');
      return;
    }
    if (pin.trim() !== DEMO_SUPERVISOR.pin) {
      setError('PIN Otorisasi Penyelia tidak sesuai.');
      return;
    }
    if (reason.trim().length < 5) {
      setError('Harap isi alasan perubahan data untuk pencatatan jejak audit.');
      return;
    }

    onAuthorized({
      supervisorId: DEMO_SUPERVISOR.userId,
      supervisorName: DEMO_SUPERVISOR.name,
      reason: reason.trim(),
    });
    setPin('');
    setReason('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-[26px] bg-white shadow-2xl ring-1 ring-[#EAEFF2]">
        <div className="flex items-center justify-between border-b border-[#EAEFF2] bg-gradient-to-r from-[#EBFDFC] via-white to-[#FFF4E8] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3FD8D4] text-[#004650]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#1C1C1E]">Otorisasi Penyelia (Oto Super)</h2>
              <p className="text-xs text-[#757575]">Pembukaan kunci koreksi data e-Form</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#F2F4F7] p-1.5 text-[#757575] hover:bg-[#E6EAEF] hover:text-[#1C1C1E]"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
            Perubahan data transaksi nasabah wajib mendapat persetujuan Penyelia dan dicatat dalam
            jejak audit ICONs.
          </p>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#005E6A]">
              User ID Penyelia
            </label>
            <input
              type="text"
              value={userId}
              onChange={(e) => {
                setUserId(e.target.value.toUpperCase());
                setError('');
              }}
              className="w-full rounded-lg border border-[#00727A] px-3.5 py-2.5 font-mono text-sm font-semibold uppercase focus:border-[#00A89D] focus:outline-none focus:ring-2 focus:ring-[#71DBD4]/35"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#005E6A]">
              PIN Otorisasi (6 Digit)
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
                placeholder="••••••"
                className="w-full rounded-lg border border-[#00727A] py-2.5 pl-10 pr-4 font-mono text-sm tracking-[0.3em] focus:border-[#00A89D] focus:outline-none focus:ring-2 focus:ring-[#71DBD4]/35"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#005E6A]">
              Alasan Koreksi Data
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError('');
              }}
              placeholder="Contoh: Penyesuaian nominal sesuai fisik uang tunai"
              className="w-full rounded-lg border border-[#00727A] px-3.5 py-2.5 text-sm focus:border-[#00A89D] focus:outline-none focus:ring-2 focus:ring-[#71DBD4]/35"
            />
          </div>

          {error && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-600">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-[44px] rounded-full bg-[#F4F5F6] px-6 text-xs font-semibold text-[#005E6A] hover:bg-[#E7ECEE]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex h-[44px] items-center gap-1.5 rounded-full bg-[#FF8500] px-6 text-xs font-bold text-white shadow-[0_4px_12px_rgba(255,133,0,0.28)] transition hover:bg-[#E67600]"
            >
              <LockOpen className="h-3.5 w-3.5" />
              <span>Otorisasi</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
