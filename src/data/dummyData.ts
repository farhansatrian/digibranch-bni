import {
  CurrencyCode,
  DummyAccount,
  DummyVirtualAccount,
  ReferenceBatch,
} from '../types/ebranch';

// Seluruh data rekening & nasabah bersifat fiktif untuk keamanan informasi
export const DUMMY_BNI_ACCOUNTS: DummyAccount[] = [
  {
    accountNo: '0123456789',
    holderName: 'Budi Santoso',
    accountType: 'Taplus Utama',
    segment: 'Perorangan',
    branchName: 'KC Harmoni',
    currency: 'IDR',
    isWondrOwned: true,
    isWondrFavorite: true,
  },
  {
    accountNo: '0987654321',
    holderName: 'Siti Rahmawati',
    accountType: 'Taplus Utama',
    segment: 'Perorangan',
    branchName: 'KC Gambir',
    currency: 'IDR',
    isWondrFavorite: true,
  },
  {
    accountNo: '8001234501',
    holderName: 'PT Nusantara Energi Mandiri',
    accountType: 'Giro Korporasi',
    segment: 'Korporasi',
    branchName: 'KC Harmoni',
    currency: 'IDR',
    isWondrFavorite: true,
  },
  {
    accountNo: '8005543219',
    holderName: 'CV Sinar Harapan Sejahtera',
    accountType: 'Taplus Bisnis',
    segment: 'Korporasi',
    branchName: 'KC Jakarta Kota',
    currency: 'IDR',
    isWondrFavorite: true,
  },
  {
    accountNo: '0456781234',
    holderName: 'Hendra Wijaya Kusuma',
    accountType: 'Taplus Bisnis',
    segment: 'Perorangan',
    branchName: 'KC Menteng',
    currency: 'IDR',
  },
  {
    accountNo: '0778899001',
    holderName: 'Dewi Kartika Sari',
    accountType: 'Taplus Muda',
    segment: 'Perorangan',
    branchName: 'KC Harmoni',
    currency: 'IDR',
  },
  {
    accountNo: '8009911223',
    holderName: 'PT Cipta Logistik Nusantara',
    accountType: 'Giro Korporasi',
    segment: 'Korporasi',
    branchName: 'KC Pecenongan',
    currency: 'IDR',
  },
  {
    accountNo: '0299118844',
    holderName: 'Budi Santoso (Valas)',
    accountType: 'Taplus Valas USD',
    segment: 'Perorangan',
    branchName: 'KC Harmoni',
    currency: 'USD',
    isWondrOwned: true,
  },
];

export const DUMMY_VIRTUAL_ACCOUNTS: DummyVirtualAccount[] = [
  {
    vaNumber: '9881002300445511',
    billerName: 'Direktorat Jenderal Pajak (MPN G3)',
    customerName: 'PT Nusantara Energi Mandiri — PPh Pasal 21',
    category: 'Pajak',
    defaultAmount: 12450000,
    description: 'Kode Billing Pajak Masa November',
  },
  {
    vaNumber: '9882008812340009',
    billerName: 'BPJS Kesehatan — Badan Usaha',
    customerName: 'CV Sinar Harapan Sejahtera (48 Peserta)',
    category: 'BPJS',
    defaultAmount: 8640000,
    description: 'Iuran BPJS Kesehatan Karyawan Bulanan',
  },
  {
    vaNumber: '9883004120260771',
    billerName: 'Universitas Nusantara — SPC H2H',
    customerName: 'Raka Pratama (NIM 2024010771)',
    category: 'Pendidikan (SPC H2H)',
    defaultAmount: 7500000,
    description: 'Pembayaran UKT Semester Genap',
  },
  {
    vaNumber: '9884009900112233',
    billerName: 'PLN Korporasi & Kawasan Industri',
    customerName: 'PT Cipta Logistik Nusantara — Gudang Barat',
    category: 'Utilitas Korporasi',
    defaultAmount: 18920000,
    description: 'Tagihan Daya Listrik Komersial',
  },
];

export const OTHER_BANKS = [
  'Bank Mandiri',
  'Bank Rakyat Indonesia (BRI)',
  'Bank Central Asia (BCA)',
  'Bank Syariah Indonesia (BSI)',
  'Bank CIMB Niaga',
  'Bank Danamon',
  'Bank Permata',
  'Bank OCBC Indonesia',
  'Bank BTN',
];

export const CURRENCY_RATES_IDR: Record<CurrencyCode, number> = {
  IDR: 1,
  USD: 15850,
  SGD: 11820,
  EUR: 17150,
  AUD: 10340,
  JPY: 105,
};

export const BENEFICIARY_COUNTRIES = [
  { country: 'Singapura', defaultSwift: 'DBSSSGSGXXX' },
  { country: 'Amerika Serikat', defaultSwift: 'CHASUS33XXX' },
  { country: 'Jepang', defaultSwift: 'BOTKJPJTXXX' },
  { country: 'Jerman', defaultSwift: 'DEUTDEFFXXX' },
  { country: 'Australia', defaultSwift: 'ANZBAU3MXXX' },
  { country: 'Inggris', defaultSwift: 'BARCGB22XXX' },
];

export const DEMO_SUPERVISOR = {
  userId: 'SPV-HRM01',
  name: 'Rina Kusumawati',
  pin: '123456',
};

export const DEMO_TELLER = {
  tellerId: 'TLR-1204',
  tellerName: 'Andi Pratama',
  branchName: 'KC Harmoni (Wilayah 12)',
  terminalId: 'ICONS-HRM-04',
};

export const DEMO_WONDR_PROFILE = {
  userId: 'wondr-budi01',
  fullName: 'Budi Santoso',
  email: 'budi.santoso@mail.id',
  phoneMasked: '0812-****-7890',
  primaryAccountNo: '0123456789',
};

export const MAX_ITEMS_PER_BARCODE = 50;
export const SOFT_NUDGE_THRESHOLD = 5;
export const CODE_VALIDITY_MS = 60 * 60 * 1000;
export const LLD_USD_THRESHOLD = 10000;

export function createSeededDemoBatches(): ReferenceBatch[] {
  const now = Date.now();
  const in55Min = new Date(now + 55 * 60 * 1000).toISOString();
  const in48Min = new Date(now + 48 * 60 * 1000).toISOString();
  const in52Min = new Date(now + 52 * 60 * 1000).toISOString();
  const in42Min = new Date(now + 42 * 60 * 1000).toISOString();
  const fiveMinAgo = new Date(now - 5 * 60 * 1000).toISOString();
  const twelveMinAgo = new Date(now - 12 * 60 * 1000).toISOString();
  const eightMinAgo = new Date(now - 8 * 60 * 1000).toISOString();
  const eighteenMinAgo = new Date(now - 18 * 60 * 1000).toISOString();

  return [
    {
      referenceCode: 'MLT-884210',
      prefix: 'MLT',
      channel: 'web',
      createdAt: fiveMinAgo,
      expiresAt: in55Min,
      status: 'aktif',
      items: [
        {
          id: 'seed-mlt-1',
          category: 'tunai',
          prefix: 'F0',
          label: 'Setoran Tunai',
          cashSubType: 'setor_tunai',
          targetAccountNo: '8001234501',
          targetAccountName: 'PT Nusantara Energi Mandiri',
          nominal: 35000000,
          currency: 'IDR',
          nominalIdrEquivalent: 35000000,
          notes: 'Setoran hasil penjualan operasional cabang barat',
          depositorName: 'Agus Setiawan',
          status: 'menunggu',
        },
        {
          id: 'seed-mlt-2',
          category: 'transfer',
          prefix: 'F2',
          label: 'Transfer BI-FAST',
          transferMethod: 'bifast',
          sourceAccountNo: '8001234501',
          sourceAccountName: 'PT Nusantara Energi Mandiri',
          targetAccountNo: '1400099887766',
          targetAccountName: 'CV Sinar Harapan Sejahtera',
          targetBankName: 'Bank Mandiri',
          nominal: 18500000,
          currency: 'IDR',
          nominalIdrEquivalent: 18500000,
          notes: 'Pelunasan invoice pengadaan barang INV-2026-118',
          depositorName: 'Agus Setiawan',
          status: 'menunggu',
        },
        {
          id: 'seed-mlt-3',
          category: 'virtual_account',
          prefix: 'F4',
          label: 'Setoran Virtual Account',
          targetAccountNo: '9882008812340009',
          targetAccountName: 'CV Sinar Harapan Sejahtera (48 Peserta)',
          vaBillerName: 'BPJS Kesehatan — Badan Usaha',
          vaCategory: 'BPJS',
          nominal: 8640000,
          currency: 'IDR',
          nominalIdrEquivalent: 8640000,
          notes: 'Iuran BPJS Kesehatan Karyawan Bulanan',
          depositorName: 'Agus Setiawan',
          status: 'menunggu',
        },
      ],
    },
    {
      referenceCode: 'F3-771204',
      prefix: 'F3',
      channel: 'wondr',
      wondrUserId: DEMO_WONDR_PROFILE.userId,
      wondrCustomerName: DEMO_WONDR_PROFILE.fullName,
      paperlessEmail: DEMO_WONDR_PROFILE.email,
      createdAt: eightMinAgo,
      expiresAt: in52Min,
      status: 'aktif',
      items: [
        {
          id: 'seed-otr-1',
          category: 'valas_otr',
          prefix: 'F3',
          label: 'Kiriman Uang Valas (OTR)',
          valasSubType: 'otr_remittance',
          sourceAccountNo: '8001234501',
          sourceAccountName: 'PT Nusantara Energi Mandiri',
          targetAccountNo: '003948102948',
          targetAccountName: 'Pacific Marine Supply Pte Ltd',
          targetBankName: 'DBS Bank Singapore',
          beneficiaryCountry: 'Singapura',
          swiftBic: 'DBSSSGSGXXX',
          currency: 'USD',
          nominal: 15000,
          exchangeRate: CURRENCY_RATES_IDR.USD,
          nominalIdrEquivalent: 15000 * CURRENCY_RATES_IDR.USD,
          usdEquivalent: 15000,
          requiresUnderlyingLld: true,
          underlyingDocDeclared: true,
          companyStampConfirmed: true,
          notes: 'Pembayaran impor suku cadang mesin PO-SG-8842',
          depositorName: 'Budi Santoso',
          status: 'menunggu',
        },
      ],
    },
    {
      referenceCode: 'F4-612098',
      prefix: 'F4',
      channel: 'wondr',
      wondrUserId: DEMO_WONDR_PROFILE.userId,
      wondrCustomerName: DEMO_WONDR_PROFILE.fullName,
      paperlessEmail: DEMO_WONDR_PROFILE.email,
      createdAt: twelveMinAgo,
      expiresAt: in48Min,
      status: 'aktif',
      items: [
        {
          id: 'seed-va-1',
          category: 'virtual_account',
          prefix: 'F4',
          label: 'Setoran Virtual Account',
          targetAccountNo: '9881002300445511',
          targetAccountName: 'PT Nusantara Energi Mandiri — PPh Pasal 21',
          vaBillerName: 'Direktorat Jenderal Pajak (MPN G3)',
          vaCategory: 'Pajak',
          nominal: 12450000,
          currency: 'IDR',
          nominalIdrEquivalent: 12450000,
          notes: 'Pembayaran Billing Pajak Masa November',
          depositorName: 'Budi Santoso',
          status: 'menunggu',
        },
      ],
    },
    {
      referenceCode: 'F0-849210',
      prefix: 'F0',
      channel: 'web',
      createdAt: eighteenMinAgo,
      expiresAt: in42Min,
      status: 'aktif',
      items: [
        {
          id: 'seed-f0-1',
          category: 'tunai',
          prefix: 'F0',
          label: 'Setoran Tunai',
          cashSubType: 'setor_tunai',
          targetAccountNo: '0987654321',
          targetAccountName: 'Siti Rahmawati',
          nominal: 25000000,
          currency: 'IDR',
          nominalIdrEquivalent: 25000000,
          notes: 'Setoran tunai tabungan keluarga',
          depositorName: 'Siti Rahmawati',
          status: 'menunggu',
        },
      ],
    },
  ];
}
