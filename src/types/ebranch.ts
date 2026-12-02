export type AppMode = 'customer' | 'teller';

export type CustomerChannel = 'web' | 'wondr';

export type TransactionCategory =
  | 'tunai'
  | 'transfer'
  | 'valas_otr'
  | 'virtual_account'
  | 'warkat';

export type CashSubType = 'setor_tunai' | 'tarik_tunai';
export type TransferMethod = 'antar_bni' | 'bifast' | 'skn' | 'rtgs';
export type ValasSubType = 'otr_remittance' | 'beli_valas' | 'jual_valas';
export type WarkatType = 'cek' | 'bilyet_giro';
export type WarkatAction = 'setoran_warkat' | 'penarikan_warkat';
export type CurrencyCode = 'IDR' | 'USD' | 'SGD' | 'EUR' | 'AUD' | 'JPY';

export type CodePrefix = 'F0' | 'F1' | 'F2' | 'F3' | 'F4' | 'F5' | 'MLT';

export type TransactionItemStatus = 'menunggu' | 'selesai' | 'ditolak';

export type BatchStatus =
  | 'aktif'
  | 'sebagian_diproses'
  | 'selesai'
  | 'ditolak'
  | 'kedaluwarsa';

export interface AuditCorrection {
  supervisorId: string;
  supervisorName: string;
  reason: string;
  timestamp: string;
  previousNominal?: number;
  previousAccount?: string;
}

export interface TransactionItem {
  id: string;
  category: TransactionCategory;
  prefix: Exclude<CodePrefix, 'MLT'>;
  label: string;

  // Common financial fields
  sourceAccountNo?: string;
  sourceAccountName?: string;
  targetAccountNo: string;
  targetAccountName: string;
  targetBankName?: string;
  nominal: number; // Always in currency specified by `currency`
  currency: CurrencyCode;
  nominalIdrEquivalent: number;
  usdEquivalent?: number;
  notes: string;
  depositorName?: string; // Nama penyetor / pembawa transaksi

  // Cash specific
  cashSubType?: CashSubType;

  // Transfer specific
  transferMethod?: TransferMethod;

  // Valas / OTR specific
  valasSubType?: ValasSubType;
  beneficiaryCountry?: string;
  swiftBic?: string;
  exchangeRate?: number;
  requiresUnderlyingLld?: boolean;
  underlyingDocDeclared?: boolean;
  companyStampConfirmed?: boolean;

  // Virtual Account specific
  vaBillerName?: string;
  vaCategory?: string;

  // Warkat specific
  warkatType?: WarkatType;
  warkatAction?: WarkatAction;
  warkatNumber?: string;
  warkatIssuerBank?: string;
  warkatEffectiveDate?: string;

  // Teller processing & guardrail states
  status: TransactionItemStatus;
  postedAt?: string;
  postingRefNumber?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  correctionLog?: AuditCorrection[];

  // VA Idempotency (9007) simulation state
  vaTimeoutSimulated?: boolean;
  vaInquiry9007ConfirmedPaid?: boolean;
  vaBackendTraceNo?: string;

  // OTR Socket Error simulation state
  otrSocketErrorActive?: boolean;
  otrRetryCount?: number;
}

export interface ReferenceBatch {
  referenceCode: string;
  prefix: CodePrefix;
  channel: CustomerChannel;
  wondrUserId?: string;
  wondrCustomerName?: string;
  paperlessEmail?: string;
  createdAt: string; // ISO string
  expiresAt: string; // ISO string (1 hour from createdAt)
  status: BatchStatus;
  items: TransactionItem[];
  isDemoSeed?: boolean;
}

export interface DummyAccount {
  accountNo: string;
  holderName: string;
  accountType: 'Taplus Bisnis' | 'Taplus Utama' | 'Giro Korporasi' | 'Taplus Muda' | 'Taplus Valas USD';
  segment: 'Perorangan' | 'Korporasi';
  branchName: string;
  currency: CurrencyCode;
  isWondrFavorite?: boolean;
  isWondrOwned?: boolean;
}

export interface DummyVirtualAccount {
  vaNumber: string;
  billerName: string;
  customerName: string;
  category: 'Pajak' | 'BPJS' | 'Pendidikan (SPC H2H)' | 'Utilitas Korporasi';
  defaultAmount?: number;
  description: string;
}

export interface QueueState {
  currentNumber: number;
  prefix: string;
  calledCount: number;
  remainingInQueue: number;
  isServing: boolean;
  lastCalledAt: string | null;
  counterLabel: string;
  soundEnabled: boolean;
}
