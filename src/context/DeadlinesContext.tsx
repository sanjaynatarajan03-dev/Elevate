import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  createDeadlineRecord,
  deleteDeadlineRecord,
  fetchDeadlines,
  updateDeadlineRecord,
} from '@/services/deadlineService';
import {
  DeadlineCategory,
  DeadlineItem,
  DeadlinePriority,
  DeadlineStatus,
} from '@/types/deadlines';
import { INITIAL_DEADLINES_MOCK } from '@/data/deadlinesMock';
import { getTodayDateKey } from '@/utils/deadlineUtils';

export interface DeadlineInput {
  title: string;
  description?: string;
  category: DeadlineCategory;
  dueDate: string;
  priority: DeadlinePriority;
  status: DeadlineStatus;
}

interface DeadlinesContextValue {
  deadlines: DeadlineItem[];
  addDeadline: (input: DeadlineInput) => void;
  updateDeadline: (id: string, input: DeadlineInput) => void;
  deleteDeadline: (id: string) => void;
  toggleCompleteDeadline: (id: string) => void;
  replaceDeadlines: (items: DeadlineItem[]) => void;
  resetDeadlines: () => void;
  refreshDeadlines: () => Promise<void>;
}

const DeadlinesContext = createContext<DeadlinesContextValue | undefined>(undefined);

export function DeadlinesProvider({ children }: { children: React.ReactNode }) {
  const { user, isConfigured } = useAuth();
  const [deadlines, setDeadlines] = useState<DeadlineItem[]>(INITIAL_DEADLINES_MOCK);

  useEffect(() => {
    if (isConfigured && user) {
      fetchDeadlines(user.id).then((res) => {
        if (res.data) setDeadlines(res.data);
      });
    }
  }, [isConfigured, user]);

  const addDeadline = (input: DeadlineInput) => {
    if (isConfigured && user) {
      createDeadlineRecord(user.id, input).then((res) => {
        if (res.data) {
          setDeadlines((prev) => [res.data!, ...prev]);
        }
      });
      return;
    }

    const newItem: DeadlineItem = {
      id: `dl-${Date.now()}`,
      title: input.title.trim(),
      description: input.description?.trim() || undefined,
      category: input.category,
      dueDate: input.dueDate,
      priority: input.priority,
      status: input.status,
      createdAt: getTodayDateKey(),
    };
    setDeadlines((prev) => [newItem, ...prev]);
  };

  const updateDeadline = (id: string, input: DeadlineInput) => {
    setDeadlines((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              title: input.title.trim(),
              description: input.description?.trim() || undefined,
              category: input.category,
              dueDate: input.dueDate,
              priority: input.priority,
              status: input.status,
            }
          : item
      )
    );
    if (isConfigured && user) {
      updateDeadlineRecord(user.id, id, input);
    }
  };

  const deleteDeadline = (id: string) => {
    setDeadlines((prev) => prev.filter((item) => item.id !== id));
    if (isConfigured && user) {
      deleteDeadlineRecord(user.id, id);
    }
  };

  const toggleCompleteDeadline = (id: string) => {
    const target = deadlines.find((d) => d.id === id);
    const nextStatus: DeadlineStatus =
      target?.status === 'Completed' ? 'Pending' : 'Completed';

    setDeadlines((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item
      )
    );
    if (isConfigured && user) {
      updateDeadlineRecord(user.id, id, { status: nextStatus });
    }
  };

  const replaceDeadlines = (items: DeadlineItem[]) => {
    setDeadlines(items);
  };

  const resetDeadlines = () => {
    setDeadlines([]);
  };

  const refreshDeadlines = async () => {
    if (isConfigured && user) {
      const res = await fetchDeadlines(user.id);
      if (res.data) setDeadlines(res.data);
    }
  };

  return (
    <DeadlinesContext.Provider
      value={{
        deadlines,
        addDeadline,
        updateDeadline,
        deleteDeadline,
        toggleCompleteDeadline,
        replaceDeadlines,
        resetDeadlines,
        refreshDeadlines,
      }}
    >
      {children}
    </DeadlinesContext.Provider>
  );
}

export function useDeadlines(): DeadlinesContextValue {
  const context = useContext(DeadlinesContext);
  if (!context) {
    throw new Error('useDeadlines must be used within a DeadlinesProvider');
  }
  return context;
}
