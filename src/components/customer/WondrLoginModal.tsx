import React, { useState } from 'react';
import { X, Fingerprint, Lock, Sparkles, Mail, History, Star } from 'lucide-react';

interface WondrLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const WondrLoginModal: React.FC<WondrLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  if (!isOpen) return null;

  const completeLogin = () => {
    setIsAuthenticating(true);
    setError('');
    setTimeout(() => {
      setIsAuthenticating(false);
      setPin('');
      onSuccess();
    }, 300);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() !== '123456') {
      setError('PIN wondr tidak sesuai. Silakan periksa kembali.');
      return;
    }
    completeLogin();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="w-full max-w-md overflow-hidden rounded-t-[28px] rounded-b-none bg-white pb-safe shadow-2xl ring-1 ring-[#E8ECEF] sm:rounded-[26px] sm:pb-0">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#EBFDFC] via-[#D6FAF8] to-[#FFF4E8] px-6 pt-3 pb-6 sm:pt-6">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#005E6A]/20 sm:hidden" />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full bg-white/80 p-1.5 text-[#757575] ring-1 ring-[#E8ECEF] hover:bg-white hover:text-[#1C1C1E]"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-[#005E6A] shadow-xs ring-1 ring-[#3FD8D4]/50">
            <Sparkles className="h-3.5 w-3.5 text-[#FF8500]" />
            <span>
              <span className="text-[#FF8500]">wondr</span> by BNI
            </span>
          </div>
          <h2 className="mt-3 text-xl font-extrabold text-[#1C1C1E]">Masuk ke Akun wondr</h2>
          <p className="mt-1 text-xs text-[#757575]">
            Hubungkan akun untuk pengisian otomatis rekening, riwayat transaksi, dan bukti digital.
          </p>
        </div>

        <div className="p-6">
          <div className="mb-5 grid grid-cols-3 gap-2 rounded-2xl bg-[#F7F8FA] p-3 text-center text-[11px] font-semibold text-[#1C1C1E]">
            <div className="flex flex-col items-center gap-1">
              <Star className="h-4 w-4 text-[#FF8500]" />
              <span>Rekening Favorit</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <History className="h-4 w-4 text-[#005E6A]" />
              <span>Riwayat Draf</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Mail className="h-4 w-4 text-[#F15A23]" />
              <span>Bukti Paperless</span>
            </div>
          </div>

          <button
            type="button"
            disabled={isAuthenticating}
            onClick={completeLogin}
            className="mb-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#3FD8D4] px-5 py-3.5 text-sm font-extrabold text-[#004650] shadow-[0_6px_18px_rgba(63,216,212,0.32)] transition hover:bg-[#2BC7C3] disabled:opacity-60"
          >
            <Fingerprint className="h-5 w-5" />
            <span>{isAuthenticating ? 'Memverifikasi...' : 'Masuk dengan Biometrik'}</span>
          </button>

          <div className="mb-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#EAEFF2]" />
            <span className="shrink-0 whitespace-nowrap text-[11px] font-medium text-[#757575]">
              atau masukkan PIN wondr
            </span>
            <div className="h-px flex-1 bg-[#EAEFF2]" />
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#005E6A]">
                PIN wondr (6 Digit)
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#757575]" />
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
                  className="w-full rounded-xl border-[1.5px] border-[#D4DCE2] py-3 pl-10 pr-4 font-mono text-sm tracking-[0.35em] focus:border-[#3FD8D4] focus:outline-none focus:ring-3 focus:ring-[#3FD8D4]/25"
                />
              </div>
              {error && <p className="mt-1.5 text-xs font-semibold text-rose-600">{error}</p>}
            </div>

            <button
              type="submit"
              disabled={isAuthenticating || pin.length < 6}
              className="w-full rounded-full bg-[#FF8500] px-5 py-3.5 text-sm font-bold text-white shadow-[0_6px_18px_rgba(255,133,0,0.28)] transition hover:bg-[#E67600] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Masuk
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
