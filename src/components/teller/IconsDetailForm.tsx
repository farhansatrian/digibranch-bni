import React, { useEffect, useState } from 'react';
import {
  Lock,
  LockOpen,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  RefreshCw,
  WifiOff,
  Printer,
  Send,
  FileCheck2,
  ShieldCheck,
  Loader2,
  Save,
  SearchCheck,
} from 'lucide-react';
import { ReferenceBatch, TransactionItem } from '../../types/ebranch';
import {
  formatCurrency,
  formatNumberInput,
  formatTimestampId,
  parseNumberInput,
  toTerbilang,
} from '../../utils/formatters';
import { useEBranch } from '../../store/ebranchStore';
import { SupervisorAuthModal } from './SupervisorAuthModal';

interface IconsDetailFormProps {
  batch: ReferenceBatch;
  item: TransactionItem;
  isBatchExpired: boolean;
  onOpenReceipt: (item: TransactionItem, isReprint?: boolean) => void;
}

const REJECT_REASONS = [
  'Nominal tidak sesuai dengan uang tunai / dokumen fisik',
  'Nomor rekening atau nama tujuan tidak sesuai',
  'Identitas nasabah / pembawa tidak sesuai ketentuan KYC',
  'Dokumen Underlying / LLD / stempel perusahaan belum lengkap',
];

export const IconsDetailForm: React.FC<IconsDetailFormProps> = ({
  batch,
  item,
  isBatchExpired,
  onOpenReceipt,
}) => {
  const {
    postItemToCore,
    rejectItem,
    correctItemWithOtoSuper,
    simulateVaTimeoutAnd9007,
    simulateOtrSocketError,
    retryOtrFromReference,
  } = useEBranch();

  const [showSupervisorModal, setShowSupervisorModal] = useState(false);
  const [isUnlockedForEdit, setIsUnlockedForEdit] = useState(false);
  const [activeAuthMeta, setActiveAuthMeta] = useState<{
    supervisorId: string;
    supervisorName: string;
    reason: string;
  } | null>(null);

  const [editAccountNo, setEditAccountNo] = useState(item.targetAccountNo);
  const [editAccountName, setEditAccountName] = useState(item.targetAccountName);
  const [editNominalText, setEditNominalText] = useState(formatNumberInput(item.nominal));
  const [editNotes, setEditNotes] = useState(item.notes);

  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectReason, setRejectReason] = useState(REJECT_REASONS[0]);

  const [tellerVerifiedKyc, setTellerVerifiedKyc] = useState(false);
  const [tellerVerifiedLld, setTellerVerifiedLld] = useState(false);

  const [vaCheckStage, setVaCheckStage] = useState<'idle' | 'timeout' | 'inquiry_9007'>('idle');
  const [otrRetrying, setOtrRetrying] = useState(false);
  const [postingLoading, setPostingLoading] = useState(false);

  useEffect(() => {
    setIsUnlockedForEdit(false);
    setActiveAuthMeta(null);
    setEditAccountNo(item.targetAccountNo);
    setEditAccountName(item.targetAccountName);
    setEditNominalText(formatNumberInput(item.nominal));
    setEditNotes(item.notes);
    setShowRejectBox(false);
    setVaCheckStage('idle');
    setOtrRetrying(false);
    setTellerVerifiedKyc(batch.channel === 'wondr');
    setTellerVerifiedLld(!item.requiresUnderlyingLld);
  }, [
    item.id,
    item.targetAccountNo,
    item.targetAccountName,
    item.nominal,
    item.notes,
    item.requiresUnderlyingLld,
    batch.channel,
  ]);

  const isPending = item.status === 'menunggu';
  const canPost =
    isPending &&
    !isBatchExpired &&
    !isUnlockedForEdit &&
    !item.otrSocketErrorActive &&
    !item.vaInquiry9007ConfirmedPaid &&
    tellerVerifiedKyc &&
    (!item.requiresUnderlyingLld || tellerVerifiedLld);

  const handleSaveOtoSuperEdit = () => {
    if (!activeAuthMeta) return;
    const parsedNominal = parseNumberInput(editNominalText);
    if (!editAccountNo.trim() || !editAccountName.trim() || parsedNominal <= 0) return;

    correctItemWithOtoSuper(
      batch.referenceCode,
      item.id,
      {
        targetAccountNo: editAccountNo.trim(),
        targetAccountName: editAccountName.trim(),
        nominal: parsedNominal,
        notes: editNotes.trim(),
      },
      {
        supervisorId: activeAuthMeta.supervisorId,
        supervisorName: activeAuthMeta.supervisorName,
        reason: activeAuthMeta.reason,
        timestamp: new Date().toISOString(),
        previousNominal: item.nominal,
        previousAccount: item.targetAccountNo,
      }
    );
    setIsUnlockedForEdit(false);
    setActiveAuthMeta(null);
  };

  const handlePostToCore = () => {
    setPostingLoading(true);
    setTimeout(() => {
      const updated = postItemToCore(batch.referenceCode, item.id);
      setPostingLoading(false);
      if (updated) onOpenReceipt(updated, false);
    }, 400);
  };

  const handleVaInquiry9007 = () => {
    setVaCheckStage('timeout');
    setTimeout(() => setVaCheckStage('inquiry_9007'), 750);
    setTimeout(() => {
      simulateVaTimeoutAnd9007(batch.referenceCode, item.id);
      setVaCheckStage('idle');
    }, 1650);
  };

  const handleRetryOtr = () => {
    setOtrRetrying(true);
    setTimeout(() => {
      const updated = retryOtrFromReference(batch.referenceCode, item.id);
      setOtrRetrying(false);
      if (updated) onOpenReceipt(updated, false);
    }, 650);
  };

  const readonlyClass =
    'w-full rounded-lg border border-[#CFD8DC] bg-[#E9EEF0] px-3.5 py-2.5 text-sm font-semibold text-[#062B30] cursor-not-allowed';
  const editableClass =
    'w-full rounded-lg border-2 border-amber-400 bg-amber-50/40 px-3.5 py-2.5 text-sm font-semibold text-[#062B30] focus:border-amber-600 focus:outline-none';

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#EAEFF2] bg-white p-5 shadow-[0_6px_22px_rgba(0,94,106,0.03)]">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#3FD8D4] font-mono text-base font-extrabold text-[#004650]">
            {item.prefix}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-[#062B30]">{item.label}</h3>
              {item.status === 'menunggu' && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                  Menunggu Verifikasi
                </span>
              )}
              {item.status === 'selesai' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Selesai
                </span>
              )}
              {item.status === 'ditolak' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">
                  <XCircle className="h-3.5 w-3.5" />
                  Ditolak
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {isUnlockedForEdit ? (
                <span className="font-semibold text-amber-700">
                  Mode Koreksi Oto Super aktif — simpan perubahan untuk mengunci kembali.
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <Lock className="h-3 w-3 text-slate-400" />
                  Data draf nasabah dalam mode read-only
                </span>
              )}
            </p>
          </div>
        </div>

        {isPending && !isBatchExpired && !isUnlockedForEdit && !item.vaInquiry9007ConfirmedPaid && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRejectBox((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>Tolak Item</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSupervisorModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
            >
              <LockOpen className="h-3.5 w-3.5" />
              <span>Ubah Data (Oto Super)</span>
            </button>
          </div>
        )}
      </div>

      {/* Reject Reason Box */}
      {showRejectBox && isPending && (
        <div className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-xs">
          <div>
            <p className="text-sm font-bold text-rose-900">Konfirmasi Penolakan Item</p>
            <p className="mt-0.5 text-rose-800">
              Nasabah dapat langsung membuat kode referensi baru di tempat tanpa mengambil nomor
              antrean ulang.
            </p>
          </div>
          <select
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="w-full rounded-lg border border-rose-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none"
          >
            {REJECT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowRejectBox(false)}
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                rejectItem(batch.referenceCode, item.id, rejectReason);
                setShowRejectBox(false);
              }}
              className="rounded-full bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700"
            >
              Konfirmasi Tolak
            </button>
          </div>
        </div>
      )}

      {/* Rejected Banner */}
      {item.status === 'ditolak' && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
          <p className="text-sm font-bold text-rose-800">Transaksi Ditolak</p>
          <p className="mt-1">
            Alasan: <strong>{item.rejectionReason}</strong>
          </p>
          <p className="mt-0.5 text-rose-700">
            Nasabah dapat membuat ulang kode referensi baru di loket tanpa antre ulang.
          </p>
        </div>
      )}

      {/* VA Inquiry 9007 Progress */}
      {vaCheckStage !== 'idle' && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-amber-600" />
            <div>
              <p className="text-sm font-bold">
                {vaCheckStage === 'timeout'
                  ? 'Respons cetak validasi VA mengalami timeout...'
                  : 'Menjalankan Auto-Inquiry 9007 ke Host Biller BNI...'}
              </p>
              <p className="text-amber-800">Memeriksa status posting backend untuk mencegah duplikasi.</p>
            </div>
          </div>
        </div>
      )}

      {/* VA 9007 Confirmed Paid Alert */}
      {item.vaInquiry9007ConfirmedPaid && (
        <div className="space-y-3 rounded-2xl border-2 border-rose-500 bg-rose-50 p-5 text-xs text-rose-950">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-rose-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  INQUIRY 9007
                </span>
                <p className="text-sm font-bold text-rose-900">
                  Transaksi Sudah Terbayar di Backend — Cegah Double Posting
                </p>
              </div>
              <p className="mt-1 leading-relaxed text-rose-900">
                Status pembayaran VA terkonfirmasi <strong>SUKSES</strong> pada host backend dengan
                Trace No.{' '}
                <span className="font-mono font-bold">{item.vaBackendTraceNo}</span>. Posting ulang
                dikunci otomatis oleh sistem.
              </p>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onOpenReceipt(item, true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#005E6A] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#004650]"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak Ulang Bukti Validasi</span>
            </button>
          </div>
        </div>
      )}

      {/* OTR Socket Error Recovery Card */}
      {item.otrSocketErrorActive && (
        <div className="space-y-3 rounded-2xl border-2 border-amber-500 bg-amber-50 p-5 text-xs text-amber-950">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-600 text-white">
              <WifiOff className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-amber-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  ERR_SOCKET_OTR
                </span>
                <p className="text-sm font-bold text-amber-950">
                  Koneksi Socket Host OTR Terputus Sementara
                </p>
              </div>
              <p className="mt-1 leading-relaxed">
                Seluruh data transaksi (SWIFT{' '}
                <span className="font-mono font-bold">{item.swiftBic ?? '-'}</span>, Beneficiary,
                Nominal) tetap tersimpan aman pada kode referensi{' '}
                <span className="font-mono font-bold">{batch.referenceCode}</span> tanpa perlu input
                ulang.
              </p>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={otrRetrying}
              onClick={handleRetryOtr}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F15A23] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#D94B18] disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${otrRetrying ? 'animate-spin' : ''}`} />
              <span>
                {otrRetrying
                  ? 'Mengirim Ulang dari Kode Referensi...'
                  : 'Retry dari Kode Referensi'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Oto Super Audit Trail */}
      {item.correctionLog && item.correctionLog.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
          <p className="font-bold text-amber-900">Jejak Audit Otorisasi Penyelia (Oto Super):</p>
          {item.correctionLog.map((log, i) => (
            <p key={i} className="mt-0.5 text-[11px]">
              • {log.supervisorId} ({log.supervisorName}) — {formatTimestampId(log.timestamp)} —{' '}
              <em>"{log.reason}"</em>
            </p>
          ))}
        </div>
      )}

      {/* READ-ONLY ICONS DETAIL FIELDS */}
      <div className="rounded-2xl border border-[#E4E6E9] bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-[#E4E6E9] pb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#005E6A]">
            Rincian Data Transaksi ICONs
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-semibold ${
              isUnlockedForEdit ? 'bg-amber-100 text-amber-800' : 'bg-[#E9EEF0] text-slate-600'
            }`}
          >
            {isUnlockedForEdit ? (
              <>
                <LockOpen className="h-3 w-3" /> Terbuka (Oto Super)
              </>
            ) : (
              <>
                <Lock className="h-3 w-3" /> Read-Only
              </>
            )}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Jenis Transaksi</span>
              <Lock className="h-3 w-3 text-slate-400" />
            </label>
            <input
              type="text"
              readOnly
              value={`[${item.prefix}] ${item.label}`}
              className={readonlyClass}
            />
          </div>

          <div>
            <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Pembawa / Penyetor</span>
              <Lock className="h-3 w-3 text-slate-400" />
            </label>
            <input
              type="text"
              readOnly
              value={item.depositorName || '-'}
              className={readonlyClass}
            />
          </div>

          {item.sourceAccountNo && (
            <div className="sm:col-span-2">
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Rekening Sumber Dana</span>
                <Lock className="h-3 w-3 text-slate-400" />
              </label>
              <input
                type="text"
                readOnly
                value={`${item.sourceAccountNo} — ${item.sourceAccountName ?? ''}`}
                className={`${readonlyClass} font-mono`}
              />
            </div>
          )}

          <div>
            <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>
                {item.category === 'virtual_account'
                  ? 'Nomor Virtual Account'
                  : 'Nomor Rekening Tujuan'}
              </span>
              {!isUnlockedForEdit && <Lock className="h-3 w-3 text-slate-400" />}
            </label>
            <input
              type="text"
              readOnly={!isUnlockedForEdit}
              value={isUnlockedForEdit ? editAccountNo : item.targetAccountNo}
              onChange={(e) => setEditAccountNo(e.target.value)}
              className={`${isUnlockedForEdit ? editableClass : readonlyClass} font-mono`}
            />
          </div>

          <div>
            <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Nama Pemilik Rekening (Lengkap)</span>
              {!isUnlockedForEdit && <Lock className="h-3 w-3 text-slate-400" />}
            </label>
            <input
              type="text"
              readOnly={!isUnlockedForEdit}
              value={isUnlockedForEdit ? editAccountName : item.targetAccountName}
              onChange={(e) => setEditAccountName(e.target.value)}
              className={isUnlockedForEdit ? editableClass : readonlyClass}
            />
          </div>

          {item.targetBankName && (
            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Bank Tujuan</span>
                <Lock className="h-3 w-3 text-slate-400" />
              </label>
              <input type="text" readOnly value={item.targetBankName} className={readonlyClass} />
            </div>
          )}

          {item.vaBillerName && (
            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Instansi / Biller VA</span>
                <Lock className="h-3 w-3 text-slate-400" />
              </label>
              <input
                type="text"
                readOnly
                value={`${item.vaBillerName} (${item.vaCategory})`}
                className={readonlyClass}
              />
            </div>
          )}

          {item.swiftBic && (
            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Negara &amp; SWIFT / BIC</span>
                <Lock className="h-3 w-3 text-slate-400" />
              </label>
              <input
                type="text"
                readOnly
                value={`${item.beneficiaryCountry} — ${item.swiftBic}`}
                className={`${readonlyClass} font-mono`}
              />
            </div>
          )}

          {item.warkatNumber && (
            <>
              <div>
                <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>Nomor Seri Warkat</span>
                  <Lock className="h-3 w-3 text-slate-400" />
                </label>
                <input
                  type="text"
                  readOnly
                  value={`${item.warkatNumber} (${item.warkatType === 'cek' ? 'Cek' : 'Bilyet Giro'})`}
                  className={`${readonlyClass} font-mono`}
                />
              </div>
              <div>
                <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>Bank Penerbit &amp; Tgl Efektif</span>
                  <Lock className="h-3 w-3 text-slate-400" />
                </label>
                <input
                  type="text"
                  readOnly
                  value={`${item.warkatIssuerBank} • ${item.warkatEffectiveDate}`}
                  className={readonlyClass}
                />
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Nominal ({item.currency})</span>
              {!isUnlockedForEdit && <Lock className="h-3 w-3 text-slate-400" />}
            </label>
            {isUnlockedForEdit ? (
              <input
                type="text"
                inputMode="numeric"
                value={editNominalText}
                onChange={(e) => setEditNominalText(formatNumberInput(e.target.value))}
                className={`${editableClass} font-mono text-base`}
              />
            ) : (
              <div className={`${readonlyClass} flex flex-wrap items-center justify-between gap-2`}>
                <span className="font-mono text-lg font-extrabold text-[#005E6A] tabular-nums">
                  {formatCurrency(item.nominal, item.currency)}
                </span>
                {item.currency !== 'IDR' && (
                  <span className="font-mono text-xs text-slate-600">
                    Ekuivalen: {formatCurrency(item.nominalIdrEquivalent, 'IDR')}
                  </span>
                )}
              </div>
            )}
            <p className="mt-1 text-xs font-medium italic text-[#00727A]">
              Terbilang:{' '}
              {toTerbilang(
                isUnlockedForEdit ? parseNumberInput(editNominalText) : item.nominal,
                item.currency
              )}
            </p>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Berita Transaksi</span>
              {!isUnlockedForEdit && <Lock className="h-3 w-3 text-slate-400" />}
            </label>
            <input
              type="text"
              readOnly={!isUnlockedForEdit}
              value={isUnlockedForEdit ? editNotes : item.notes}
              onChange={(e) => setEditNotes(e.target.value)}
              className={isUnlockedForEdit ? editableClass : readonlyClass}
            />
          </div>
        </div>

        {isUnlockedForEdit && (
          <div className="mt-5 flex justify-end gap-3 border-t border-amber-200 pt-4">
            <button
              type="button"
              onClick={() => {
                setIsUnlockedForEdit(false);
                setActiveAuthMeta(null);
              }}
              className="h-[44px] rounded-full bg-[#F4F5F6] px-5 text-xs font-semibold text-[#005E6A]"
            >
              Batalkan
            </button>
            <button
              type="button"
              onClick={handleSaveOtoSuperEdit}
              className="inline-flex h-[44px] items-center gap-1.5 rounded-full bg-amber-600 px-6 text-xs font-bold text-white hover:bg-amber-700"
            >
              <Save className="h-4 w-4" />
              <span>Simpan Koreksi &amp; Kunci</span>
            </button>
          </div>
        )}
      </div>

      {/* Verification & Action Bar */}
      {isPending && !isBatchExpired && !isUnlockedForEdit && (
        <div className="space-y-3 rounded-2xl border border-[#E4E6E9] bg-white p-5 sm:p-6">
          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#005E6A]">
            <FileCheck2 className="h-4 w-4 text-[#00A89D]" />
            Verifikasi Loket Sebelum Posting
          </h4>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#E4E6E9] bg-[#F8FAFB] p-3.5 text-xs font-medium text-[#062B30]">
            <input
              type="checkbox"
              checked={tellerVerifiedKyc}
              onChange={(e) => setTellerVerifiedKyc(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#005E6A]"
            />
            <span>
              {batch.channel === 'web'
                ? 'Identitas fisik nasabah (e-KTP / Kartu Debit / Buku Tabungan) telah diperiksa sesuai kanal Web Tanpa Login, serta nominal fisik/dokumen cocok.'
                : 'Identitas terikat akun wondr dan nominal fisik/dokumen telah sesuai dengan draf.'}
            </span>
          </label>

          {item.requiresUnderlyingLld && (
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-medium text-amber-950">
              <input
                type="checkbox"
                checked={tellerVerifiedLld}
                onChange={(e) => setTellerVerifiedLld(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-amber-600"
              />
              <span>
                <strong>Kelengkapan LLD (&gt; USD 10.000):</strong> Dokumen Underlying (Invoice/PO)
                dan stempel/otorisasi perusahaan telah diperiksa lengkap.
              </span>
            </label>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {/* Clean ICONs operational host tools (VA 9007 / OTR Socket Recovery) */}
            <div className="flex flex-wrap items-center gap-2">
              {item.category === 'virtual_account' && (
                <button
                  type="button"
                  disabled={vaCheckStage !== 'idle'}
                  onClick={handleVaInquiry9007}
                  className="inline-flex h-[46px] items-center gap-1.5 rounded-full border border-[#005E6A]/30 bg-[#EFFAF9] px-5 text-xs font-bold text-[#005E6A] transition hover:bg-[#DFF5F3] disabled:opacity-50"
                >
                  <SearchCheck className="h-4 w-4 text-[#00A89D]" />
                  <span>Cek Status VA (Inquiry 9007)</span>
                </button>
              )}

              {item.category === 'valas_otr' && !item.otrSocketErrorActive && (
                <button
                  type="button"
                  onClick={() => simulateOtrSocketError(batch.referenceCode, item.id)}
                  className="inline-flex h-[46px] items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-5 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
                >
                  <WifiOff className="h-4 w-4" />
                  <span>Cek Gangguan Socket OTR</span>
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={!canPost || postingLoading}
              onClick={handlePostToCore}
              className="inline-flex h-[48px] items-center gap-2 rounded-full bg-[#FF8500] px-7 text-sm font-bold text-white shadow-[0_6px_18px_rgba(255,133,0,0.28)] transition hover:bg-[#E67600] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {postingLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memposting ke Core...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Posting ke Core (ICONs)</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Posted Confirmation Bar */}
      {item.status === 'selesai' && !item.vaInquiry9007ConfirmedPaid && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="flex items-center gap-3 text-xs text-emerald-950">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-sm font-bold text-emerald-900">
                Transaksi Berhasil Diposting ke Core ICONs
              </p>
              <p className="text-emerald-800">
                No. Validasi: <span className="font-mono font-bold">{item.postingRefNumber}</span> •{' '}
                {item.postedAt ? formatTimestampId(item.postedAt) : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenReceipt(item, false)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#005E6A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#004650]"
          >
            <Printer className="h-4 w-4" />
            <span>Lihat Bukti Validasi</span>
          </button>
        </div>
      )}

      <SupervisorAuthModal
        isOpen={showSupervisorModal}
        onClose={() => setShowSupervisorModal(false)}
        onAuthorized={(meta) => {
          setActiveAuthMeta(meta);
          setShowSupervisorModal(false);
          setIsUnlockedForEdit(true);
        }}
      />
    </div>
  );
};
