import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  fetchAdminComplaintsApi,
  fetchMyComplaintsApi,
  submitComplaintApi,
  replyToComplaintApi,
  fetchComplaintStatsApi,
  type ApiComplaint,
} from '@/services/adminService';

export type IssueType = 'fraud' | 'technical' | 'suggestion' | 'other';

export interface Complaint {
  id: string;
  userId: string;
  username: string;
  productId?: string;
  issueType: IssueType;
  subject: string;
  message: string;
  status: 'pending' | 'resolved';
  date: string;
  adminReply?: string;
}

function mapApiComplaint(c: ApiComplaint): Complaint {
  return {
    id: c.id,
    userId: c.userId,
    username: c.username,
    productId: c.productId || undefined,
    issueType: c.issueType as IssueType,
    subject: c.subject,
    message: c.message,
    status: c.status as 'pending' | 'resolved',
    date: c.date,
    adminReply: c.adminReply || undefined,
  };
}

interface ComplaintsContextType {
  complaints: Complaint[];
  loading: boolean;
  loadComplaints: () => Promise<void>;
  addComplaint: (complaint: Omit<Complaint, 'id' | 'date' | 'status'>) => Promise<void>;
  updateComplaintStatus: (id: string, status: 'pending' | 'resolved') => void;
  replyToComplaint: (id: string, reply: string) => Promise<void>;
  getStats: () => {
    total: number;
    pending: number;
    resolved: number;
    byType: Record<IssueType, number>;
  };
}

const ComplaintsContext = createContext<ComplaintsContextType | undefined>(undefined);

export const ComplaintsProvider = ({ children }: { children: ReactNode }) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    try {
      if (currentUser?.isAdmin) {
        const res = await fetchAdminComplaintsApi({ per_page: 100 });
        setComplaints(res.data.map(mapApiComplaint));
      } else if (currentUser) {
        const res = await fetchMyComplaintsApi({ per_page: 100 });
        setComplaints(res.data.map(mapApiComplaint));
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      loadComplaints();
    }
  }, [currentUser, loadComplaints]);

  const addComplaint = async (complaintData: Omit<Complaint, 'id' | 'date' | 'status'>) => {
    const result = await submitComplaintApi({
      product_id: complaintData.productId,
      issue_type: complaintData.issueType,
      subject: complaintData.subject,
      message: complaintData.message,
    });
    setComplaints(prev => [mapApiComplaint(result), ...prev]);
  };

  const updateComplaintStatus = (id: string, status: 'pending' | 'resolved') => {
    setComplaints(prev =>
      prev.map(c => (c.id === id ? { ...c, status } : c))
    );
  };

  const replyToComplaintFn = async (id: string, reply: string) => {
    const result = await replyToComplaintApi(id, reply);
    setComplaints(prev =>
      prev.map(c => c.id === id ? mapApiComplaint(result) : c)
    );
  };

  const getStats = () => {
    const total = complaints.length;
    const pending = complaints.filter(c => c.status === 'pending').length;
    const resolved = complaints.filter(c => c.status === 'resolved').length;
    const byType: Record<IssueType, number> = {
      fraud: complaints.filter(c => c.issueType === 'fraud').length,
      technical: complaints.filter(c => c.issueType === 'technical').length,
      suggestion: complaints.filter(c => c.issueType === 'suggestion').length,
      other: complaints.filter(c => c.issueType === 'other').length,
    };
    return { total, pending, resolved, byType };
  };

  return (
    <ComplaintsContext.Provider
      value={{
        complaints,
        loading,
        loadComplaints,
        addComplaint,
        updateComplaintStatus,
        replyToComplaint: replyToComplaintFn,
        getStats,
      }}
    >
      {children}
    </ComplaintsContext.Provider>
  );
};

export const useComplaints = () => {
  const context = useContext(ComplaintsContext);
  if (!context) {
    throw new Error('useComplaints must be used within a ComplaintsProvider');
  }
  return context;
};

export const getIssueTypeLabel = (type: IssueType): string => {
  const labels: Record<IssueType, string> = {
    fraud: 'بلاغ عن احتيال',
    technical: 'مشكلة تقنية',
    suggestion: 'اقتراح',
    other: 'أخرى',
  };
  return labels[type];
};
