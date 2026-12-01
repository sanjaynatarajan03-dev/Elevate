import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CalendarEventCategory, ImportantEvent } from '@/types/calendar';

const EVENTS_STORAGE_KEY = '@elevate/important_events';

export interface ImportantEventInput {
  title: string;
  description?: string;
  date: string;
  category: CalendarEventCategory;
}

interface CalendarContextValue {
  events: ImportantEvent[];
  addEvent: (input: ImportantEventInput) => void;
  updateEvent: (id: string, input: ImportantEventInput) => void;
  deleteEvent: (id: string) => void;
}

const CalendarContext = createContext<CalendarContextValue | undefined>(undefined);

export function CalendarProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<ImportantEvent[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(EVENTS_STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setEvents(parsed);
        }
      })
      .catch(() => {});
  }, []);

  const persist = (next: ImportantEvent[]) => {
    setEvents(next);
    AsyncStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  };

  const addEvent = (input: ImportantEventInput) => {
    const now = new Date().toISOString();
    const newEvent: ImportantEvent = {
      id: `evt-${Date.now()}`,
      title: input.title.trim(),
      description: input.description?.trim() || undefined,
      date: input.date,
      category: input.category,
      createdAt: now,
      updatedAt: now,
    };
    persist([newEvent, ...events]);
  };

  const updateEvent = (id: string, input: ImportantEventInput) => {
    const now = new Date().toISOString();
    const next = events.map((e) =>
      e.id === id
        ? {
            ...e,
            title: input.title.trim(),
            description: input.description?.trim() || undefined,
            date: input.date,
            category: input.category,
            updatedAt: now,
          }
        : e
    );
    persist(next);
  };

  const deleteEvent = (id: string) => {
    persist(events.filter((e) => e.id !== id));
  };

  return (
    <CalendarContext.Provider value={{ events, addEvent, updateEvent, deleteEvent }}>
      {children}
    </CalendarContext.Provider>
  );
}

export function useCalendar(): CalendarContextValue {
  const context = useContext(CalendarContext);
  if (!context) {
    throw new Error('useCalendar must be used within a CalendarProvider');
  }
  return context;
}
