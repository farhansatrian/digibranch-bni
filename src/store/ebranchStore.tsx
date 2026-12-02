import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AuditCorrection,
  BatchStatus,
  CodePrefix,
  CustomerChannel,
  QueueState,
  ReferenceBatch,
  TransactionItem,
} from '../types/ebranch';
import {
  CODE_VALIDITY_MS,
  createSeededDemoBatches,
  CURRENCY_RATES_IDR,
  DEMO_WONDR_PROFILE,
  LLD_USD_THRESHOLD,
} from '../data/dummyData';
import {
  convertToUsdEquivalent,
  generateReferenceCode,
  generateTraceNumber,
} from '../utils/formatters';
import { resetRateLimit } from '../utils/rateLimiter';

const BATCHES_STORAGE_KEY = 'bni_ebranch_batches_v1';
const QUEUE_STORAGE_KEY = 'bni_ebranch_queue_v1';

const DEFAULT_QUEUE_STATE: QueueState = {
  currentNumber: 14,
  prefix: 'A',
  calledCount: 14,
  remainingInQueue: 9,
  isServing: true,
  lastCalledAt: new Date().toISOString(),
  counterLabel: 'Loket Teller 04',
  soundEnabled: true,
};

function deriveBatchStatus(batch: ReferenceBatch): BatchStatus {
  const now = Date.now();
  const isExpired = new Date(batch.expiresAt).getTime() <= now;

  const allDone = batch.items.every((i) => i.status === 'selesai');
  const allRejected = batch.items.every((i) => i.status === 'ditolak');
  const allResolved = batch.items.every((i) => i.status === 'selesai' || i.status === 'ditolak');
  const anyProcessed = batch.items.some((i) => i.status === 'selesai' || i.status === 'ditolak');

  if (allDone) return 'selesai';
  if (allRejected) return 'ditolak';
  if (allResolved) return 'selesai';
  if (isExpired && !anyProcessed) return 'kedaluwarsa';
  if (anyProcessed) return 'sebagian_diproses';
  return 'aktif';
}

function loadBatches(): ReferenceBatch[] {
  try {
    const raw = localStorage.getItem(BATCHES_STORAGE_KEY);
    if (!raw) {
      const seeded = createSeededDemoBatches();
      localStorage.setItem(BATCHES_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as ReferenceBatch[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeded = createSeededDemoBatches();
      localStorage.setItem(BATCHES_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed.map((b) => ({ ...b, status: deriveBatchStatus(b) }));
  } catch {
    return createSeededDemoBatches();
  }
}

function loadQueueState(): QueueState {
  try {
    const raw = localStorage.getItem(QUEUE_STORAGE_KEY);
    if (!raw) return DEFAULT_QUEUE_STATE;
    return { ...DEFAULT_QUEUE_STATE, ...(JSON.parse(raw) as Partial<QueueState>) };
  } catch {
    return DEFAULT_QUEUE_STATE;
  }
}

function playSubtleChime() {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [523.25, 659.25]; // C5 -> E5 gentle branch bell
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      gain.gain.setValueAtTime(0.001, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.38);
    });
  } catch {
    // Audio playback optional
  }
}

interface EBranchContextValue {
  batches: ReferenceBatch[];
  queueState: QueueState;
  createBatch: (params: {
    items: TransactionItem[];
    channel: CustomerChannel;
    paperlessEmail?: string;
  }) => ReferenceBatch;
  getBatchByCode: (code: string) => ReferenceBatch | undefined;
  postItemToCore: (refCode: string, itemId: string) => TransactionItem | null;
  rejectItem: (refCode: string, itemId: string, reason: string) => void;
  rejectAllPendingInBatch: (refCode: string, reason: string) => void;
  correctItemWithOtoSuper: (
    refCode: string,
    itemId: string,
    updates: {
      targetAccountNo: string;
      targetAccountName: string;
      nominal: number;
      notes: string;
    },
    audit: AuditCorrection
  ) => void;
  simulateVaTimeoutAnd9007: (refCode: string, itemId: string) => TransactionItem | null;
  simulateOtrSocketError: (refCode: string, itemId: string) => void;
  retryOtrFromReference: (refCode: string, itemId: string) => TransactionItem | null;
  callNextQueue: () => void;
  recallQueue: () => void;
  finishCurrentQueue: () => void;
  toggleQueueSound: () => void;
  resetDemoData: () => void;
}

const EBranchContext = createContext<EBranchContextValue | null>(null);

export const EBranchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [batches, setBatches] = useState<ReferenceBatch[]>(() => loadBatches());
  const [queueState, setQueueState] = useState<QueueState>(() => loadQueueState());

  const persistBatches = useCallback((updater: (prev: ReferenceBatch[]) => ReferenceBatch[]) => {
    setBatches((prev) => {
      const next = updater(prev).map((b) => ({ ...b, status: deriveBatchStatus(b) }));
      try {
        localStorage.setItem(BATCHES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, []);

  const persistQueue = useCallback((updater: (prev: QueueState) => QueueState) => {
    setQueueState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Cross-tab real-time sync via localStorage 'storage' event
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === BATCHES_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as ReferenceBatch[];
          setBatches(parsed.map((b) => ({ ...b, status: deriveBatchStatus(b) })));
        } catch {
          // ignore
        }
      }
      if (e.key === QUEUE_STORAGE_KEY && e.newValue) {
        try {
          setQueueState(JSON.parse(e.newValue) as QueueState);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const createBatch = useCallback(
    ({
      items,
      channel,
      paperlessEmail,
    }: {
      items: TransactionItem[];
      channel: CustomerChannel;
      paperlessEmail?: string;
    }): ReferenceBatch => {
      const prefix: CodePrefix = items.length > 1 ? 'MLT' : items[0].prefix;
      const now = Date.now();
      const newBatch: ReferenceBatch = {
        referenceCode: generateReferenceCode(prefix),
        prefix,
        channel,
        wondrUserId: channel === 'wondr' ? DEMO_WONDR_PROFILE.userId : undefined,
        wondrCustomerName: channel === 'wondr' ? DEMO_WONDR_PROFILE.fullName : undefined,
        paperlessEmail: channel === 'wondr' && paperlessEmail ? paperlessEmail : undefined,
        createdAt: new Date(now).toISOString(),
        expiresAt: new Date(now + CODE_VALIDITY_MS).toISOString(),
        status: 'aktif',
        items: items.map((item) => ({ ...item, status: 'menunggu' })),
      };

      persistBatches((prev) => [newBatch, ...prev]);
      return newBatch;
    },
    [persistBatches]
  );

  const getBatchByCode = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      return batches.find((b) => b.referenceCode.toUpperCase() === normalized);
    },
    [batches]
  );

  const postItemToCore = useCallback(
    (refCode: string, itemId: string): TransactionItem | null => {
      let updatedItem: TransactionItem | null = null;
      const nowIso = new Date().toISOString();
      const trace = generateTraceNumber('ICN');

      persistBatches((prev) =>
        prev.map((batch) => {
          if (batch.referenceCode.toUpperCase() !== refCode.toUpperCase()) return batch;
          return {
            ...batch,
            items: batch.items.map((item) => {
              if (item.id !== itemId) return item;
              updatedItem = {
                ...item,
                status: 'selesai',
                postedAt: nowIso,
                postingRefNumber: trace,
                otrSocketErrorActive: false,
              };
              return updatedItem;
            }),
          };
        })
      );

      return updatedItem;
    },
    [persistBatches]
  );

  const rejectItem = useCallback(
    (refCode: string, itemId: string, reason: string) => {
      const nowIso = new Date().toISOString();
      persistBatches((prev) =>
        prev.map((batch) => {
          if (batch.referenceCode.toUpperCase() !== refCode.toUpperCase()) return batch;
          return {
            ...batch,
            items: batch.items.map((item) =>
              item.id === itemId
                ? {
                    ...item,
                    status: 'ditolak',
                    rejectedAt: nowIso,
                    rejectionReason: reason,
                    otrSocketErrorActive: false,
                  }
                : item
            ),
          };
        })
      );
    },
    [persistBatches]
  );

  const rejectAllPendingInBatch = useCallback(
    (refCode: string, reason: string) => {
      const nowIso = new Date().toISOString();
      persistBatches((prev) =>
        prev.map((batch) => {
          if (batch.referenceCode.toUpperCase() !== refCode.toUpperCase()) return batch;
          return {
            ...batch,
            items: batch.items.map((item) =>
              item.status === 'menunggu'
                ? {
                    ...item,
                    status: 'ditolak',
                    rejectedAt: nowIso,
                    rejectionReason: reason,
                    otrSocketErrorActive: false,
                  }
                : item
            ),
          };
        })
      );
    },
    [persistBatches]
  );

  const correctItemWithOtoSuper = useCallback(
    (
      refCode: string,
      itemId: string,
      updates: {
        targetAccountNo: string;
        targetAccountName: string;
        nominal: number;
        notes: string;
      },
      audit: AuditCorrection
    ) => {
      persistBatches((prev) =>
        prev.map((batch) => {
          if (batch.referenceCode.toUpperCase() !== refCode.toUpperCase()) return batch;
          return {
            ...batch,
            items: batch.items.map((item) => {
              if (item.id !== itemId) return item;
              const idrEq = updates.nominal * CURRENCY_RATES_IDR[item.currency];
              const usdEq = convertToUsdEquivalent(updates.nominal, item.currency);
              return {
                ...item,
                targetAccountNo: updates.targetAccountNo,
                targetAccountName: updates.targetAccountName,
                nominal: updates.nominal,
                nominalIdrEquivalent: idrEq,
                usdEquivalent: item.category === 'valas_otr' ? usdEq : item.usdEquivalent,
                requiresUnderlyingLld:
                  item.category === 'valas_otr' ? usdEq > LLD_USD_THRESHOLD : item.requiresUnderlyingLld,
                notes: updates.notes,
                correctionLog: [...(item.correctionLog ?? []), audit],
              };
            }),
          };
        })
      );
    },
    [persistBatches]
  );

  const simulateVaTimeoutAnd9007 = useCallback(
    (refCode: string, itemId: string): TransactionItem | null => {
      let result: TransactionItem | null = null;
      const nowIso = new Date().toISOString();
      const backendTrace = generateTraceNumber('9007-VA');

      persistBatches((prev) =>
        prev.map((batch) => {
          if (batch.referenceCode.toUpperCase() !== refCode.toUpperCase()) return batch;
          return {
            ...batch,
            items: batch.items.map((item) => {
              if (item.id !== itemId) return item;
              result = {
                ...item,
                status: 'selesai',
                postedAt: nowIso,
                postingRefNumber: backendTrace,
                vaTimeoutSimulated: true,
                vaInquiry9007ConfirmedPaid: true,
                vaBackendTraceNo: backendTrace,
              };
              return result;
            }),
          };
        })
      );

      return result;
    },
    [persistBatches]
  );

  const simulateOtrSocketError = useCallback(
    (refCode: string, itemId: string) => {
      persistBatches((prev) =>
        prev.map((batch) => {
          if (batch.referenceCode.toUpperCase() !== refCode.toUpperCase()) return batch;
          return {
            ...batch,
            items: batch.items.map((item) =>
              item.id === itemId
                ? {
                    ...item,
                    otrSocketErrorActive: true,
                  }
                : item
            ),
          };
        })
      );
    },
    [persistBatches]
  );

  const retryOtrFromReference = useCallback(
    (refCode: string, itemId: string): TransactionItem | null => {
      let updated: TransactionItem | null = null;
      const nowIso = new Date().toISOString();
      const trace = generateTraceNumber('OTR');

      persistBatches((prev) =>
        prev.map((batch) => {
          if (batch.referenceCode.toUpperCase() !== refCode.toUpperCase()) return batch;
          return {
            ...batch,
            items: batch.items.map((item) => {
              if (item.id !== itemId) return item;
              updated = {
                ...item,
                status: 'selesai',
                postedAt: nowIso,
                postingRefNumber: trace,
                otrSocketErrorActive: false,
                otrRetryCount: (item.otrRetryCount ?? 0) + 1,
              };
              return updated;
            }),
          };
        })
      );

      return updated;
    },
    [persistBatches]
  );

  const callNextQueue = useCallback(() => {
    persistQueue((prev) => {
      if (prev.soundEnabled) playSubtleChime();
      const nextRem = prev.remainingInQueue > 0 ? prev.remainingInQueue - 1 : 6;
      return {
        ...prev,
        currentNumber: prev.currentNumber + 1,
        calledCount: prev.calledCount + 1,
        remainingInQueue: nextRem,
        isServing: true,
        lastCalledAt: new Date().toISOString(),
      };
    });
  }, [persistQueue]);

  const recallQueue = useCallback(() => {
    persistQueue((prev) => {
      if (prev.soundEnabled) playSubtleChime();
      return {
        ...prev,
        isServing: true,
        lastCalledAt: new Date().toISOString(),
      };
    });
  }, [persistQueue]);

  const finishCurrentQueue = useCallback(() => {
    persistQueue((prev) => ({
      ...prev,
      isServing: false,
    }));
  }, [persistQueue]);

  const toggleQueueSound = useCallback(() => {
    persistQueue((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  }, [persistQueue]);

  const resetDemoData = useCallback(() => {
    const seeded = createSeededDemoBatches();
    localStorage.setItem(BATCHES_STORAGE_KEY, JSON.stringify(seeded));
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(DEFAULT_QUEUE_STATE));
    resetRateLimit();
    setBatches(seeded);
    setQueueState(DEFAULT_QUEUE_STATE);
  }, []);

  return (
    <EBranchContext.Provider
      value={{
        batches,
        queueState,
        createBatch,
        getBatchByCode,
        postItemToCore,
        rejectItem,
        rejectAllPendingInBatch,
        correctItemWithOtoSuper,
        simulateVaTimeoutAnd9007,
        simulateOtrSocketError,
        retryOtrFromReference,
        callNextQueue,
        recallQueue,
        finishCurrentQueue,
        toggleQueueSound,
        resetDemoData,
      }}
    >
      {children}
    </EBranchContext.Provider>
  );
};

export function useEBranch(): EBranchContextValue {
  const ctx = useContext(EBranchContext);
  if (!ctx) throw new Error('useEBranch must be used within EBranchProvider');
  return ctx;
}
