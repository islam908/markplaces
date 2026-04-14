import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  fetchDeletionLogsApi,
  fetchDeletionLogStatsApi,
  type ApiDeletionLog,
} from '@/services/adminService';

export type DeleteReason = 'sold_platform' | 'sold_external' | 'changed_mind' | 'other';

export interface DeletionLog {
  id: string;
  productId: string;
  productTitle: string;
  productPrice: number;
  sellerId: string;
  sellerName: string;
  reason: DeleteReason;
  deletedAt: string;
}

export const getReasonLabel = (reason: DeleteReason): string => {
  const labels: Record<DeleteReason, string> = {
    sold_platform: 'تم البيع عبر Marktplace',
    sold_external: 'تم البيع خارج الموقع',
    changed_mind: 'تراجع عن البيع',
    other: 'سبب آخر',
  };
  return labels[reason];
};

function mapApiDeletionLog(l: ApiDeletionLog): DeletionLog {
  return {
    id: l.id,
    productId: l.productId,
    productTitle: l.productTitle,
    productPrice: l.productPrice,
    sellerId: l.sellerId,
    sellerName: l.sellerName,
    reason: l.reason as DeleteReason,
    deletedAt: l.deletedAt,
  };
}

interface DeletionLogsContextType {
  deletionLogs: DeletionLog[];
  loading: boolean;
  loadDeletionLogs: () => Promise<void>;
  addDeletionLog: (log: Omit<DeletionLog, 'id' | 'deletedAt'>) => void;
  getStats: () => {
    soldPlatform: number;
    soldExternal: number;
    changedMind: number;
    other: number;
    total: number;
  };
}

const DeletionLogsContext = createContext<DeletionLogsContextType | undefined>(undefined);

export const DeletionLogsProvider = ({ children }: { children: ReactNode }) => {
  const [deletionLogs, setDeletionLogs] = useState<DeletionLog[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();

  const loadDeletionLogs = useCallback(async () => {
    if (!currentUser?.isAdmin) return;
    setLoading(true);
    try {
      const res = await fetchDeletionLogsApi({ per_page: 100 });
      setDeletionLogs(res.data.map(mapApiDeletionLog));
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [currentUser?.isAdmin]);

  useEffect(() => {
    if (currentUser?.isAdmin) {
      loadDeletionLogs();
    }
  }, [currentUser?.isAdmin, loadDeletionLogs]);

  const addDeletionLog = (log: Omit<DeletionLog, 'id' | 'deletedAt'>) => {
    // This is typically created server-side when a product is deleted.
    // We add it locally for optimistic UI in case it's needed.
    const newLog: DeletionLog = {
      ...log,
      id: `del-${Date.now()}`,
      deletedAt: new Date().toISOString(),
    };
    setDeletionLogs(prev => [newLog, ...prev]);
  };

  const getStats = () => {
    const stats = {
      soldPlatform: 0,
      soldExternal: 0,
      changedMind: 0,
      other: 0,
      total: deletionLogs.length,
    };

    deletionLogs.forEach(log => {
      switch (log.reason) {
        case 'sold_platform':
          stats.soldPlatform++;
          break;
        case 'sold_external':
          stats.soldExternal++;
          break;
        case 'changed_mind':
          stats.changedMind++;
          break;
        case 'other':
          stats.other++;
          break;
      }
    });

    return stats;
  };

  return (
    <DeletionLogsContext.Provider value={{ deletionLogs, loading, loadDeletionLogs, addDeletionLog, getStats }}>
      {children}
    </DeletionLogsContext.Provider>
  );
};

export const useDeletionLogs = () => {
  const context = useContext(DeletionLogsContext);
  if (!context) {
    throw new Error('useDeletionLogs must be used within a DeletionLogsProvider');
  }
  return context;
};