import React, { useMemo, useState } from 'react';
import { Info, AlertCircle, AlertTriangle, Shield, CheckCircle2 } from 'lucide-react';
import {
  CurrencyCode,
  CustomerChannel,
  TransactionItem,
  TransferMethod,
  WarkatType,
} from '../../types/ebranch';
import {
  BENEFICIARY_COUNTRIES,
  CURRENCY_RATES_IDR,
  DEMO_WONDR_PROFILE,
  DUMMY_BNI_ACCOUNTS,
  DUMMY_VIRTUAL_ACCOUNTS,
  LLD_USD_THRESHOLD,
  OTHER_BANKS,
} from '../../data/dummyData';
import {
  convertToUsdEquivalent,
  formatCurrency,
  formatNumberInput,
  maskAccountName,
  parseNumberInput,
  toTerbilang,
} from '../../utils/formatters';
import { OutlinedInput, OutlinedSelect } from '../common/OutlinedField';
import { SubServiceSelection } from './SubMenuScreen';

export type ActiveFormSelection =
  | SubServiceSelection
  | { category: 'virtual_account'; variant: 'va' };

interface TransactionFormProps {
  selection: ActiveFormSelection;
  channel: CustomerChannel;
  onBack: () => void;
  onAddItem: (item: TransactionItem) => void;
}

function getFormHeading(selection: ActiveFormSelection): string {
  switch (selection.category) {
    case 'tunai':
      return selection.variant === 'setor_tunai' ? 'Setoran Tunai' : 'Tarikan Tunai';
    case 'transfer':
      return selection.variant === 'antar_bni'
        ? 'Transfer ke Rekening BNI'
        : 'Transfer ke Bank Lain';
    case 'valas_otr':
      return selection.variant === 'otr_remittance'
        ? 'Kiriman Uang Valas (OTR)'
        : 'Beli / Jual Valas';
    case 'virtual_account':
      return 'Setoran Virtual Account';
    case 'warkat':
      return selection.variant === 'setoran_warkat' ? 'Setoran Warkat' : 'Penarikan Warkat';
  }
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  selection,
  channel,
  onBack,
  onAddItem,
}) => {
  const { category, variant } = selection;

  // Transfer options
  const [transferMethod, setTransferMethod] = useState<TransferMethod>(
    category === 'transfer' && variant === 'antar_bni' ? 'antar_bni' : 'bifast'
  );
  const [targetBankName, setTargetBankName] = useState(OTHER_BANKS[0]);

  // Valas options
  const [valasDealType, setValasDealType] = useState<'beli_valas' | 'jual_valas'>('beli_valas');
  const [currency, setCurrency] = useState<CurrencyCode>(category === 'valas_otr' ? 'USD' : 'IDR');
  const [beneficiaryCountry, setBeneficiaryCountry] = useState(BENEFICIARY_COUNTRIES[0].country);
  const [swiftBic, setSwiftBic] = useState(BENEFICIARY_COUNTRIES[0].defaultSwift);
  const [beneficiaryNameManual, setBeneficiaryNameManual] = useState('');
  const [beneficiaryBankManual, setBeneficiaryBankManual] = useState('DBS Bank Singapore');
  const [underlyingDocDeclared, setUnderlyingDocDeclared] = useState(false);
  const [companyStampConfirmed, setCompanyStampConfirmed] = useState(false);

  // Warkat options
  const [warkatType, setWarkatType] = useState<WarkatType>('bilyet_giro');
  const [warkatNumber, setWarkatNumber] = useState('');
  const [warkatIssuerBank, setWarkatIssuerBank] = useState('Bank BNI');
  const [warkatEffectiveDate, setWarkatEffectiveDate] = useState('2026-12-01');

  // Target & amount fields (Step 1)
  const [targetAccountNo, setTargetAccountNo] = useState(
    channel === 'wondr' && category === 'tunai' ? DEMO_WONDR_PROFILE.primaryAccountNo : ''
  );
  const [nominalText, setNominalText] = useState('');
  const [notes, setNotes] = useState('');
  const [showNotesTip, setShowNotesTip] = useState(false);

  // Depositor / Sender fields (Step 2)
  const [senderIdType, setSenderIdType] = useState<'rekening_bni' | 'ektp' | 'paspor'>(
    category === 'transfer' || (category === 'valas_otr' && variant === 'otr_remittance')
      ? 'rekening_bni'
      : channel === 'wondr'
        ? 'rekening_bni'
        : 'ektp'
  );
  const [sourceAccountNo, setSourceAccountNo] = useState(
    channel === 'wondr' ? DEMO_WONDR_PROFILE.primaryAccountNo : ''
  );
  const [senderIdNumber, setSenderIdNumber] = useState('');
  const [depositorName, setDepositorName] = useState(
    channel === 'wondr' ? DEMO_WONDR_PROFILE.fullName : ''
  );
  const [depositorPhone, setDepositorPhone] = useState(channel === 'wondr' ? '081298767890' : '');
  const [formError, setFormError] = useState('');

  const nominal = parseNumberInput(nominalText);
  const activeCurrency: CurrencyCode = category === 'valas_otr' ? currency : 'IDR';
  const isOtr = category === 'valas_otr' && variant === 'otr_remittance';
  const isExternalTransfer = category === 'transfer' && variant === 'bank_lain';
  const requiresBniSourceAccount =
    senderIdType === 'rekening_bni' &&
    (category === 'transfer' || isOtr || sourceAccountNo.trim().length > 0);

  // Real-time BNI Source Account Inquiry
  const sourceInquiry = useMemo(() => {
    const clean = sourceAccountNo.replace(/\D/g, '');
    if (!clean) return { status: 'empty' as const };
    if (clean.length < 10) {
      return { status: 'invalid_format' as const, message: 'Nomor rekening BNI terdiri dari 10 digit.' };
    }
    const found = DUMMY_BNI_ACCOUNTS.find((a) => a.accountNo === clean);
    if (!found) {
      return { status: 'not_found' as const, message: 'Nomor rekening BNI tidak ditemukan.' };
    }
    return { status: 'valid' as const, account: found };
  }, [sourceAccountNo]);

  // Real-time Target Account / VA Inquiry
  const targetInquiry = useMemo(() => {
    const clean = targetAccountNo.replace(/\D/g, '');
    if (!clean) return { status: 'empty' as const };

    if (category === 'virtual_account') {
      if (clean.length < 12) {
        return { status: 'invalid_format' as const, message: 'Nomor Virtual Account BNI minimal 12–16 digit.' };
      }
      const va = DUMMY_VIRTUAL_ACCOUNTS.find((v) => v.vaNumber === clean);
      if (!va) {
        return { status: 'not_found' as const, message: 'Nomor Virtual Account tidak terdaftar.' };
      }
      return { status: 'valid_va' as const, va };
    }

    if (isExternalTransfer) {
      if (clean.length < 10 || clean.length > 16) {
        return { status: 'invalid_format' as const, message: 'Nomor rekening bank tujuan harus 10–16 digit.' };
      }
      const mockExternalNames = [
        'PT Mitra Karya Sentosa',
        'CV Bintang Timur Abadi',
        'Rizky Pratama Putra',
        'Nadia Kusuma Wardani',
      ];
      const hash = clean.split('').reduce((acc, ch) => acc + Number(ch), 0);
      return {
        status: 'valid_external' as const,
        holderName: mockExternalNames[hash % mockExternalNames.length],
      };
    }

    if (isOtr) {
      if (targetAccountNo.trim().length < 8) {
        return { status: 'invalid_format' as const, message: 'Nomor rekening / IBAN minimal 8 karakter.' };
      }
      return { status: 'valid_otr' as const };
    }

    if (clean.length < 10) {
      return { status: 'invalid_format' as const, message: 'Nomor rekening BNI terdiri dari 10 digit.' };
    }
    const found = DUMMY_BNI_ACCOUNTS.find((a) => a.accountNo === clean);
    if (!found) {
      return { status: 'not_found' as const, message: 'Nomor rekening BNI tidak ditemukan.' };
    }
    return { status: 'valid_bni' as const, account: found };
  }, [targetAccountNo, category, isExternalTransfer, isOtr]);

  const exchangeRate = CURRENCY_RATES_IDR[activeCurrency];
  const idrEquivalent = nominal * exchangeRate;
  const usdEquivalent =
    category === 'valas_otr' ? convertToUsdEquivalent(nominal, activeCurrency) : 0;
  const requiresUnderlyingLld = category === 'valas_otr' && usdEquivalent > LLD_USD_THRESHOLD;

  const displayInquiryName = (fullName: string) =>
    channel === 'web' ? maskAccountName(fullName) : fullName;

  const resolvedTargetDisplayName = useMemo(() => {
    if (targetInquiry.status === 'valid_bni') {
      return displayInquiryName(targetInquiry.account.holderName);
    }
    if (targetInquiry.status === 'valid_external') {
      return displayInquiryName(targetInquiry.holderName);
    }
    if (targetInquiry.status === 'valid_va') {
      return displayInquiryName(targetInquiry.va.customerName);
    }
    return '';
  }, [targetInquiry, channel]);

  const resolvedSenderDisplayName = useMemo(() => {
    if (senderIdType === 'rekening_bni' && sourceInquiry.status === 'valid') {
      return displayInquiryName(sourceInquiry.account.holderName);
    }
    return depositorName;
  }, [senderIdType, sourceInquiry, depositorName, channel]);

  const favoriteAccounts = DUMMY_BNI_ACCOUNTS.filter((a) => a.isWondrFavorite);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (nominal <= 0) {
      setFormError('Masukkan jumlah nominal transaksi yang valid.');
      return;
    }

    if (category === 'transfer') {
      const activeMethod: TransferMethod = variant === 'antar_bni' ? 'antar_bni' : transferMethod;
      if (activeMethod === 'bifast' && nominal > 250_000_000) {
        setFormError('Batas maksimal layanan BI-FAST adalah Rp 250.000.000 per transaksi.');
        return;
      }
      if (activeMethod === 'skn' && nominal > 1_000_000_000) {
        setFormError('Batas maksimal layanan SKN/Kliring adalah Rp 1.000.000.000 per transaksi.');
        return;
      }
      if (activeMethod === 'rtgs' && nominal < 100_000_000) {
        setFormError('Layanan RTGS mensyaratkan nominal minimal Rp 100.000.000.');
        return;
      }
      if (senderIdType === 'rekening_bni' && sourceInquiry.status !== 'valid') {
        setFormError('Masukkan nomor rekening sumber dana BNI yang valid pada Data Pengirim.');
        return;
      }
    }

    if (category === 'valas_otr') {
      if (isOtr) {
        if (sourceInquiry.status !== 'valid') {
          setFormError('Masukkan nomor rekening sumber dana BNI yang valid pada Data Pengirim.');
          return;
        }
        if (targetInquiry.status !== 'valid_otr') {
          setFormError('Nomor rekening penerima luar negeri / IBAN belum valid.');
          return;
        }
        if (!beneficiaryNameManual.trim() || !beneficiaryBankManual.trim() || !swiftBic.trim()) {
          setFormError('Lengkapi nama penerima, bank tujuan, dan kode SWIFT / BIC.');
          return;
        }
      } else if (targetInquiry.status !== 'valid_bni') {
        setFormError('Masukkan nomor rekening BNI yang valid.');
        return;
      }

      if (requiresUnderlyingLld && (!underlyingDocDeclared || !companyStampConfirmed)) {
        setFormError(
          'Transaksi ekuivalen > USD 10.000 wajib mengonfirmasi dokumen Underlying/LLD dan otorisasi perusahaan.'
        );
        return;
      }
    }

    if (category === 'tunai' && targetInquiry.status !== 'valid_bni') {
      setFormError('Masukkan nomor rekening BNI yang valid.');
      return;
    }

    if (category === 'transfer') {
      if (variant === 'antar_bni' && targetInquiry.status !== 'valid_bni') {
        setFormError('Nomor rekening tujuan BNI tidak valid.');
        return;
      }
      if (variant === 'bank_lain' && targetInquiry.status !== 'valid_external') {
        setFormError('Nomor rekening bank tujuan tidak valid (10–16 digit).');
        return;
      }
    }

    if (category === 'virtual_account' && targetInquiry.status !== 'valid_va') {
      setFormError('Masukkan nomor Virtual Account BNI yang terdaftar.');
      return;
    }

    if (category === 'warkat') {
      if (targetInquiry.status !== 'valid_bni') {
        setFormError('Masukkan nomor rekening BNI tujuan yang valid.');
        return;
      }
      if (warkatNumber.trim().length < 5) {
        setFormError('Masukkan nomor seri warkat (Cek / Bilyet Giro) yang valid.');
        return;
      }
    }

    const id = `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const finalDepositorName =
      senderIdType === 'rekening_bni' && sourceInquiry.status === 'valid'
        ? sourceInquiry.account.holderName
        : depositorName.trim() ||
          (channel === 'wondr' ? DEMO_WONDR_PROFILE.fullName : 'Nasabah Cabang');

    if (category === 'tunai') {
      if (targetInquiry.status !== 'valid_bni') return;
      const isSetor = variant === 'setor_tunai';
      onAddItem({
        id,
        category: 'tunai',
        prefix: isSetor ? 'F0' : 'F1',
        label: isSetor ? 'Setoran Tunai' : 'Tarikan Tunai',
        cashSubType: variant,
        targetAccountNo: targetInquiry.account.accountNo,
        targetAccountName: targetInquiry.account.holderName,
        nominal,
        currency: 'IDR',
        nominalIdrEquivalent: nominal,
        notes: notes.trim() || (isSetor ? 'Setoran Tunai' : 'Tarikan Tunai'),
        depositorName: finalDepositorName,
        status: 'menunggu',
      });
      return;
    }

    if (category === 'transfer') {
      const activeMethod: TransferMethod = variant === 'antar_bni' ? 'antar_bni' : transferMethod;
      const methodLabels: Record<TransferMethod, string> = {
        antar_bni: 'Transfer ke Rekening BNI',
        bifast: 'Transfer BI-FAST',
        skn: 'Transfer SKN / Kliring',
        rtgs: 'Transfer RTGS',
      };
      const resolvedName =
        targetInquiry.status === 'valid_bni'
          ? targetInquiry.account.holderName
          : targetInquiry.status === 'valid_external'
            ? targetInquiry.holderName
            : '';

      onAddItem({
        id,
        category: 'transfer',
        prefix: 'F2',
        label: methodLabels[activeMethod],
        transferMethod: activeMethod,
        sourceAccountNo:
          senderIdType === 'rekening_bni' && sourceInquiry.status === 'valid'
            ? sourceInquiry.account.accountNo
            : 'TUNAI-LOKET',
        sourceAccountName:
          senderIdType === 'rekening_bni' && sourceInquiry.status === 'valid'
            ? sourceInquiry.account.holderName
            : 'Tunai di Loket Cabang',
        targetAccountNo: targetAccountNo.replace(/\D/g, ''),
        targetAccountName: resolvedName,
        targetBankName: activeMethod === 'antar_bni' ? 'Bank BNI' : targetBankName,
        nominal,
        currency: 'IDR',
        nominalIdrEquivalent: nominal,
        notes: notes.trim() || 'Transfer Cabang BNI',
        depositorName: finalDepositorName,
        status: 'menunggu',
      });
      return;
    }

    if (category === 'valas_otr') {
      const subType = isOtr ? 'otr_remittance' : valasDealType;
      const labelMap = {
        otr_remittance: 'Kiriman Uang Valas (OTR)',
        beli_valas: `Beli Valas (${activeCurrency})`,
        jual_valas: `Jual Valas (${activeCurrency})`,
      };
      onAddItem({
        id,
        category: 'valas_otr',
        prefix: 'F3',
        label: labelMap[subType],
        valasSubType: subType,
        sourceAccountNo:
          isOtr && sourceInquiry.status === 'valid' ? sourceInquiry.account.accountNo : undefined,
        sourceAccountName:
          isOtr && sourceInquiry.status === 'valid' ? sourceInquiry.account.holderName : undefined,
        targetAccountNo: isOtr
          ? targetAccountNo.trim()
          : targetInquiry.status === 'valid_bni'
            ? targetInquiry.account.accountNo
            : '',
        targetAccountName: isOtr
          ? beneficiaryNameManual.trim()
          : targetInquiry.status === 'valid_bni'
            ? targetInquiry.account.holderName
            : '',
        targetBankName: isOtr ? beneficiaryBankManual.trim() : 'Bank BNI',
        beneficiaryCountry: isOtr ? beneficiaryCountry : 'Indonesia',
        swiftBic: isOtr ? swiftBic.trim().toUpperCase() : undefined,
        currency: activeCurrency,
        nominal,
        exchangeRate,
        nominalIdrEquivalent: idrEquivalent,
        usdEquivalent,
        requiresUnderlyingLld,
        underlyingDocDeclared,
        companyStampConfirmed,
        notes: notes.trim() || labelMap[subType],
        depositorName: finalDepositorName,
        status: 'menunggu',
      });
      return;
    }

    if (category === 'virtual_account') {
      if (targetInquiry.status !== 'valid_va') return;
      onAddItem({
        id,
        category: 'virtual_account',
        prefix: 'F4',
        label: 'Setoran Virtual Account',
        targetAccountNo: targetInquiry.va.vaNumber,
        targetAccountName: targetInquiry.va.customerName,
        vaBillerName: targetInquiry.va.billerName,
        vaCategory: targetInquiry.va.category,
        nominal,
        currency: 'IDR',
        nominalIdrEquivalent: nominal,
        notes: notes.trim() || targetInquiry.va.description,
        depositorName: finalDepositorName,
        status: 'menunggu',
      });
      return;
    }

    if (category === 'warkat') {
      if (targetInquiry.status !== 'valid_bni') return;
      const wLabel = `${variant === 'setoran_warkat' ? 'Setoran' : 'Penarikan'} ${
        warkatType === 'cek' ? 'Cek' : 'Bilyet Giro'
      }`;
      onAddItem({
        id,
        category: 'warkat',
        prefix: 'F5',
        label: wLabel,
        warkatType,
        warkatAction: variant,
        warkatNumber: warkatNumber.trim().toUpperCase(),
        warkatIssuerBank,
        warkatEffectiveDate,
        targetAccountNo: targetInquiry.account.accountNo,
        targetAccountName: targetInquiry.account.holderName,
        nominal,
        currency: 'IDR',
        nominalIdrEquivalent: nominal,
        notes: notes.trim() || `${wLabel} ${warkatNumber.trim().toUpperCase()}`,
        depositorName: finalDepositorName,
        status: 'menunggu',
      });
    }
  };

  return (
    <div className="mx-auto max-w-[1000px] bg-white px-4 pt-6 pb-28 sm:px-10 sm:py-10">
      {/* Left-aligned Page Heading */}
      <h1 className="text-[22px] font-extrabold tracking-tight text-[#1C1C1E] sm:text-[28px]">
        {getFormHeading(selection)}
      </h1>

      {/* Outer Form Card Container */}
      <form
        onSubmit={handleSubmit}
        className="mt-4 rounded-[24px] border-0 bg-white p-0 sm:mt-5 sm:border-[2px] sm:border-[#EAEFF2] sm:p-12 sm:shadow-[0_8px_30px_rgba(0,94,106,0.04)]"
      >
        {/* VERTICAL STEP 1: DATA PENERIMA / TRANSAKSI */}
        <div className="relative pl-0 sm:pl-12">
          {/* Connecting vertical guide line (desktop only) */}
          <div className="absolute left-[13px] top-8 bottom-0 hidden w-px bg-[#EAEFF2] sm:block" />

          {/* Step 1 Badge & Title */}
          <div className="relative flex items-center gap-2.5 pb-3 sm:gap-3 sm:pb-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3FD8D4] text-xs font-extrabold text-[#004650] sm:absolute sm:-left-12">
              1
            </span>
            <h2 className="text-[16px] font-bold text-[#005E6A] sm:text-[17px]">
              {category === 'virtual_account'
                ? 'Data Virtual Account'
                : category === 'warkat'
                  ? 'Data Warkat & Rekening'
                  : 'Data Penerima'}
            </h2>
          </div>

          <p className="mb-5 text-[13.5px] text-[#757575] sm:mb-6 sm:text-sm">
            Lengkapi <strong className="text-[#1C1C1E]">data transaksi</strong> di bawah ini.
          </p>

          <div className="space-y-5 pb-8 sm:space-y-6 sm:pb-10">
            {/* External Transfer Method & Bank */}
            {isExternalTransfer && (
              <div className="grid gap-5 sm:grid-cols-2">
                <OutlinedSelect
                  label="Layanan Transfer"
                  value={transferMethod}
                  onChange={(v) => setTransferMethod(v as TransferMethod)}
                  options={[
                    { value: 'bifast', label: 'BI-FAST (Maks. Rp 250 Juta)' },
                    { value: 'skn', label: 'SKN / Kliring (Maks. Rp 1 Miliar)' },
                    { value: 'rtgs', label: 'RTGS (Min. Rp 100 Juta)' },
                  ]}
                />
                <OutlinedSelect
                  label="Bank Tujuan"
                  value={targetBankName}
                  onChange={setTargetBankName}
                  options={OTHER_BANKS.map((b) => ({ value: b, label: b }))}
                />
              </div>
            )}

            {/* Valas Sub-Options */}
            {category === 'valas_otr' && !isOtr && (
              <OutlinedSelect
                label="Jenis Transaksi Valas"
                value={valasDealType}
                onChange={(v) => setValasDealType(v as 'beli_valas' | 'jual_valas')}
                options={[
                  { value: 'beli_valas', label: 'Beli Valuta Asing' },
                  { value: 'jual_valas', label: 'Jual Valuta Asing' },
                ]}
              />
            )}

            {isOtr && (
              <div className="grid gap-5 sm:grid-cols-2">
                <OutlinedSelect
                  label="Negara Tujuan"
                  value={beneficiaryCountry}
                  onChange={(val) => {
                    setBeneficiaryCountry(val);
                    const match = BENEFICIARY_COUNTRIES.find((c) => c.country === val);
                    if (match) setSwiftBic(match.defaultSwift);
                  }}
                  options={BENEFICIARY_COUNTRIES.map((c) => ({
                    value: c.country,
                    label: c.country,
                  }))}
                />
                <OutlinedInput
                  label="Kode SWIFT / BIC"
                  value={swiftBic}
                  onChange={(v) => setSwiftBic(v.toUpperCase())}
                  placeholder="Contoh: DBSSSGSGXXX"
                  inputClassName="font-mono uppercase"
                />
                <OutlinedInput
                  label="Nama Bank Penerima"
                  value={beneficiaryBankManual}
                  onChange={setBeneficiaryBankManual}
                  placeholder="Masukkan nama bank penerima"
                />
                <OutlinedInput
                  label="Nama Penerima (Beneficiary)"
                  value={beneficiaryNameManual}
                  onChange={setBeneficiaryNameManual}
                  placeholder="Masukkan nama lengkap penerima"
                />
              </div>
            )}

            {/* Warkat Fields */}
            {category === 'warkat' && (
              <div className="grid gap-5 sm:grid-cols-3">
                <OutlinedSelect
                  label="Jenis Warkat"
                  value={warkatType}
                  onChange={(v) => setWarkatType(v as WarkatType)}
                  options={[
                    { value: 'bilyet_giro', label: 'Bilyet Giro' },
                    { value: 'cek', label: 'Cek' },
                  ]}
                />
                <OutlinedInput
                  label="Nomor Seri Warkat"
                  value={warkatNumber}
                  onChange={(v) => setWarkatNumber(v.toUpperCase())}
                  placeholder={warkatType === 'bilyet_giro' ? 'BG-7748201' : 'CK-5519204'}
                  inputClassName="font-mono uppercase"
                />
                <OutlinedInput
                  label="Tanggal Efektif"
                  type="date"
                  value={warkatEffectiveDate}
                  onChange={setWarkatEffectiveDate}
                />
                <OutlinedSelect
                  label="Bank Penerbit Warkat"
                  value={warkatIssuerBank}
                  onChange={setWarkatIssuerBank}
                  options={[
                    { value: 'Bank BNI', label: 'Bank BNI' },
                    ...OTHER_BANKS.map((b) => ({ value: b, label: b })),
                  ]}
                  className="sm:col-span-3"
                />
              </div>
            )}

            {/* Quick-pick for wondr saved accounts OR clean VA biller shortcuts */}
            {channel === 'wondr' &&
              category !== 'virtual_account' &&
              !isExternalTransfer &&
              !isOtr && (
                <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                  <span className="shrink-0 text-xs font-semibold text-[#757575]">Tersimpan:</span>
                  {favoriteAccounts.map((acc) => (
                    <button
                      key={acc.accountNo}
                      type="button"
                      onClick={() => setTargetAccountNo(acc.accountNo)}
                      className="shrink-0 rounded-full border border-[#3FD8D4]/70 bg-[#EBFDFC] px-3 py-1.5 text-xs font-bold text-[#005E6A] transition active:scale-95 hover:bg-[#3FD8D4]/30"
                    >
                      {acc.holderName.split(' ').slice(0, 2).join(' ')} • {acc.accountNo.slice(-4)}
                    </button>
                  ))}
                </div>
              )}

            {category === 'virtual_account' && (
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                <span className="shrink-0 text-xs font-semibold text-[#757575]">Instansi:</span>
                {DUMMY_VIRTUAL_ACCOUNTS.map((va) => (
                  <button
                    key={va.vaNumber}
                    type="button"
                    onClick={() => {
                      setTargetAccountNo(va.vaNumber);
                      if (va.defaultAmount) setNominalText(formatNumberInput(va.defaultAmount));
                      setNotes(va.description);
                      setFormError('');
                    }}
                    className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition active:scale-95 ${
                      targetAccountNo === va.vaNumber
                        ? 'border-[#3FD8D4] bg-[#3FD8D4] text-[#004650]'
                        : 'border-[#EAEFF2] bg-[#F7F8FA] text-[#1C1C1E] hover:border-[#3FD8D4] hover:bg-[#EBFDFC]'
                    }`}
                  >
                    {va.category}
                  </button>
                ))}
              </div>
            )}

            {/* Nomor Rekening / VA Input */}
            <OutlinedInput
              label={
                category === 'virtual_account'
                  ? 'Nomor Virtual Account'
                  : isOtr
                    ? 'Nomor Rekening Penerima / IBAN'
                    : category === 'tunai' && variant === 'tarik_tunai'
                      ? 'Nomor Rekening BNI'
                      : 'Nomor Rekening'
              }
              value={targetAccountNo}
              inputMode={isOtr ? 'text' : 'numeric'}
              onChange={(val) => {
                setTargetAccountNo(
                  isOtr ? val.toUpperCase().slice(0, 24) : val.replace(/\D/g, '').slice(0, 16)
                );
                setFormError('');
              }}
              placeholder={
                category === 'virtual_account'
                  ? 'Masukkan nomor Virtual Account BNI'
                  : isOtr
                    ? 'Masukkan nomor rekening / IBAN tujuan'
                    : 'Masukkan 10 digit nomor rekening BNI'
              }
              inputClassName="font-mono"
              suffix={
                targetInquiry.status === 'valid_bni' ||
                targetInquiry.status === 'valid_va' ||
                targetInquiry.status === 'valid_external' ? (
                  <CheckCircle2 className="h-5 w-5 text-[#00A89D]" />
                ) : undefined
              }
              hint={
                targetInquiry.status === 'invalid_format' || targetInquiry.status === 'not_found'
                  ? targetInquiry.message
                  : targetInquiry.status === 'valid_va'
                    ? `${targetInquiry.va.billerName} — ${targetInquiry.va.category}`
                    : targetInquiry.status === 'valid_bni' && channel === 'web'
                      ? 'Nama disamarkan demi privasi • Nama lengkap tampil di layar Teller'
                      : undefined
              }
              hintVariant={
                targetInquiry.status === 'invalid_format' || targetInquiry.status === 'not_found'
                  ? 'error'
                  : 'teal'
              }
            />

            {/* Auto-filled Disabled Recipient Name (Exact eBranch BCA pattern) */}
            {!isOtr && (
              <OutlinedInput
                label={category === 'virtual_account' ? 'Nama Pelanggan / Tagihan' : 'Nama Penerima'}
                value={resolvedTargetDisplayName}
                placeholder={
                  category === 'virtual_account'
                    ? 'Nama pelanggan muncul otomatis'
                    : 'Nama penerima muncul otomatis'
                }
                disabled
              />
            )}

            {/* Thin Horizontal Rule (Exact eBranch BCA divider) */}
            <hr className="border-t border-[#E4E6E9]" />

            {/* 2-Column Row: Jenis Mata Uang | Jumlah */}
            <div className="grid gap-5 sm:grid-cols-2">
              {category === 'valas_otr' ? (
                <OutlinedSelect
                  label="Jenis Mata Uang"
                  value={currency}
                  onChange={(v) => setCurrency(v as CurrencyCode)}
                  options={(['USD', 'SGD', 'EUR', 'AUD', 'JPY'] as CurrencyCode[]).map((c) => ({
                    value: c,
                    label: `${c} — Kurs Rp ${CURRENCY_RATES_IDR[c].toLocaleString('id-ID')}`,
                  }))}
                />
              ) : (
                <OutlinedSelect
                  label="Jenis Mata Uang"
                  value="IDR"
                  onChange={() => {}}
                  disabled
                  options={[{ value: 'IDR', label: 'IDR - Indonesia Rupiah' }]}
                />
              )}

              <OutlinedInput
                label="Jumlah"
                prefix={activeCurrency === 'IDR' ? 'Rp' : activeCurrency}
                inputMode="numeric"
                value={nominalText}
                onChange={(v) => {
                  setNominalText(formatNumberInput(v));
                  setFormError('');
                }}
                placeholder="0"
                inputClassName="font-mono font-semibold"
                hint={
                  nominal > 0
                    ? category === 'valas_otr'
                      ? `${toTerbilang(nominal, activeCurrency)} (≈ ${formatCurrency(idrEquivalent, 'IDR')})`
                      : toTerbilang(nominal, 'IDR')
                    : undefined
                }
                hintVariant="teal"
              />
            </div>

            {/* Cash withdrawal > 100M notice */}
            {category === 'tunai' && variant === 'tarik_tunai' && nominal > 100_000_000 && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p>
                  Penarikan tunai di atas <strong>Rp 100.000.000</strong> mengikuti ketersediaan kas
                  cabang dan verifikasi tambahan di loket Teller.
                </p>
              </div>
            )}

            {/* Automatic LLD & Underlying Detection for Valas/OTR > USD 10,000 */}
            {requiresUnderlyingLld && (
              <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-950">
                <div className="flex items-start gap-2.5">
                  <Shield className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <div>
                    <p className="text-sm font-bold text-amber-900">
                      Kelengkapan Dokumen Underlying &amp; LLD (&gt; USD 10.000)
                    </p>
                    <p className="mt-0.5 leading-relaxed">
                      Nominal ekuivalen <strong>{formatCurrency(usdEquivalent, 'USD')}</strong>{' '}
                      mewajibkan dokumen <em>Underlying</em> (Invoice/PO/Perjanjian), pelaporan Lalu
                      Lintas Devisa (LLD), serta stempel &amp; otorisasi perusahaan saat verifikasi
                      di cabang.
                    </p>
                  </div>
                </div>
                <label className="flex cursor-pointer items-start gap-2.5 rounded-lg bg-white p-2.5 font-medium">
                  <input
                    type="checkbox"
                    checked={underlyingDocDeclared}
                    onChange={(e) => setUnderlyingDocDeclared(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#005E6A]"
                  />
                  <span>Dokumen Underlying &amp; kelengkapan LLD telah disiapkan untuk verifikasi Teller.</span>
                </label>
                <label className="flex cursor-pointer items-start gap-2.5 rounded-lg bg-white p-2.5 font-medium">
                  <input
                    type="checkbox"
                    checked={companyStampConfirmed}
                    onChange={(e) => setCompanyStampConfirmed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#005E6A]"
                  />
                  <span>Dokumen telah dilengkapi tanda tangan pejabat berwenang dan stempel perusahaan.</span>
                </label>
              </div>
            )}

            {/* Berita with trailing (i) info icon (Exact eBranch BCA detail) */}
            <OutlinedInput
              label="Berita"
              value={notes}
              maxLength={100}
              onChange={setNotes}
              placeholder="Tambahkan keterangan transaksi (opsional)"
              suffix={
                <button
                  type="button"
                  onClick={() => setShowNotesTip((s) => !s)}
                  className="text-[#00727A] hover:text-[#005E6A]"
                  aria-label="Informasi kolom berita"
                >
                  <Info className="h-5 w-5" />
                </button>
              }
              hint={
                showNotesTip
                  ? 'Berita akan tercetak pada mutasi rekening dan bukti validasi transaksi (maks. 100 karakter).'
                  : undefined
              }
            />
          </div>
        </div>

        {/* VERTICAL STEP 2: DATA PENYETOR / PENGIRIM */}
        <div className="relative border-t border-[#EAEFF2] pt-7 pl-0 sm:border-t-0 sm:pt-0 sm:pl-12">
          <div className="relative flex items-center gap-2.5 pb-3 sm:gap-3 sm:pb-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3FD8D4] text-xs font-extrabold text-[#004650] sm:absolute sm:-left-12">
              2
            </span>
            <h2 className="text-[16px] font-bold text-[#005E6A] sm:text-[17px]">
              {category === 'transfer' || isOtr ? 'Data Pengirim & Sumber Dana' : 'Data Penyetor'}
            </h2>
          </div>

          <p className="mb-5 text-[13.5px] text-[#757575] sm:mb-6 sm:text-sm">
            Lengkapi <strong className="text-[#1C1C1E]">identitas pembawa transaksi</strong> di cabang.
          </p>

          <div className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <OutlinedSelect
                label={category === 'transfer' || isOtr ? 'Sumber Dana / Jenis ID' : 'Jenis ID'}
                value={senderIdType}
                onChange={(v) => setSenderIdType(v as 'rekening_bni' | 'ektp' | 'paspor')}
                options={
                  isOtr
                    ? [{ value: 'rekening_bni', label: 'Rekening BNI (Debit Rekening)' }]
                    : [
                        { value: 'rekening_bni', label: 'Rekening BNI' },
                        { value: 'ektp', label: 'e-KTP (Tunai di Loket)' },
                        { value: 'paspor', label: 'Paspor' },
                      ]
                }
                hint="Wajib membawa kartu identitas asli / kartu debit saat verifikasi di loket."
                hintVariant="orange"
              />

              {senderIdType === 'rekening_bni' ? (
                <OutlinedInput
                  label="Nomor Rekening BNI"
                  inputMode="numeric"
                  value={sourceAccountNo}
                  onChange={(v) => {
                    setSourceAccountNo(v.replace(/\D/g, '').slice(0, 10));
                    setFormError('');
                  }}
                  placeholder="Masukkan 10 digit nomor rekening BNI"
                  inputClassName="font-mono"
                  suffix={
                    sourceInquiry.status === 'valid' ? (
                      <CheckCircle2 className="h-5 w-5 text-[#00A89D]" />
                    ) : undefined
                  }
                  hint={
                    requiresBniSourceAccount &&
                    (sourceInquiry.status === 'invalid_format' ||
                      sourceInquiry.status === 'not_found')
                      ? sourceInquiry.message
                      : undefined
                  }
                  hintVariant="error"
                />
              ) : (
                <OutlinedInput
                  label={senderIdType === 'ektp' ? 'Nomor e-KTP (NIK)' : 'Nomor Paspor'}
                  value={senderIdNumber}
                  onChange={setSenderIdNumber}
                  placeholder={
                    senderIdType === 'ektp' ? '16 digit NIK sesuai e-KTP' : 'Masukkan nomor paspor'
                  }
                  inputClassName="font-mono"
                />
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <OutlinedInput
                label="Nama Penyetor Sesuai Identitas"
                value={resolvedSenderDisplayName}
                disabled={senderIdType === 'rekening_bni' && sourceInquiry.status === 'valid'}
                onChange={setDepositorName}
                placeholder="Nama lengkap sesuai identitas"
              />
              <OutlinedInput
                label="Nomor Handphone"
                inputMode="tel"
                value={depositorPhone}
                onChange={(v) => setDepositorPhone(v.replace(/[^\d+]/g, '').slice(0, 15))}
                placeholder="Contoh: 0812xxxxxxxx"
              />
            </div>
          </div>
        </div>

        {/* Form Validation Error */}
        {formError && (
          <div className="mt-6 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 sm:ml-12">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* Sticky Mobile Bottom CTA Dock / Inline Desktop Pill Action Buttons */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-[#EAEFF2] bg-white/95 px-4 pt-3 pb-safe backdrop-blur-md sm:static sm:mt-10 sm:ml-12 sm:border-0 sm:bg-transparent sm:p-0 sm:gap-5">
          <button
            type="button"
            onClick={onBack}
            className="h-[50px] flex-1 rounded-full bg-[#F2F4F7] text-[15px] font-bold text-[#1C1C1E] transition active:scale-[0.98] hover:bg-[#E6EAEF] sm:h-[54px] sm:flex-none sm:w-[180px]"
          >
            Kembali
          </button>
          <button
            type="submit"
            className="h-[50px] flex-[1.6] rounded-full bg-[#FF8500] text-[15px] font-bold text-white shadow-[0_6px_18px_rgba(255,133,0,0.28)] transition active:scale-[0.98] hover:bg-[#E67600] sm:h-[54px] sm:flex-none sm:w-[180px]"
          >
            Selanjutnya
          </button>
        </div>
      </form>
    </div>
  );
};
