import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  fetchAttendanceRecords,
  fetchAttendanceSettings,
  saveAttendanceTarget,
  upsertAttendanceRecord,
  upsertSubjectInitials,
} from '@/services/attendanceService';
import {
  createSubject,
  deleteSubjectRecord,
  fetchSubjects,
  updateSubjectRecord,
} from '@/services/subjectService';
import {
  clearTimetable,
  createSpecialClassRecord,
  createTimetablePeriod,
  deleteSpecialClassRecord,
  deleteTimetablePeriod,
  updateTimetablePeriod,
  fetchSaturdayDecisions,
  fetchSpecialClasses,
  fetchTimetable,
  fetchTimetableConfig,
  updateSpecialClassRecord,
  upsertSaturdayDecision,
  upsertTimetableConfig,
} from '@/services/timetableService';
import {
  AttendanceRecord,
  AttendanceStatus,
  OverallAttendanceStats,
  PeriodNumber,
  SaturdayDecision,
  SourceWeekday,
  SpecialClass,
  Subject,
  SubjectAttendanceStats,
  TimetableConfig,
  WeeklyTimetableSlot,
} from '@/types/attendance';
import {
  INITIAL_ATTENDANCE_RECORDS_MOCK,
  INITIAL_SUBJECTS_MOCK,
  INITIAL_TIMETABLE_MOCK,
} from '@/data/attendanceMock';
import {
  calculateOverallAttendance,
  calculateSubjectAttendance,
  DEFAULT_TIMETABLE_CONFIG,
} from '@/utils/attendanceCalculations';

interface AttendanceContextValue {
  subjects: Subject[];
  timetableSlots: WeeklyTimetableSlot[];
  attendanceRecords: AttendanceRecord[];
  timetableConfig: TimetableConfig;
  specialClasses: SpecialClass[];
  saturdayDecisions: SaturdayDecision[];
  targetPercentage: number;
  overallStats: OverallAttendanceStats;
  subjectStats: SubjectAttendanceStats[];
  markAttendance: (params: {
    date: string;
    slotId: string;
    subjectId: string;
    periodNumber: PeriodNumber;
    status: AttendanceStatus;
    isExtraClass?: boolean;
    specialClassId?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateTimetableConfig: (next: TimetableConfig) => void;
  saveSaturdayDecision: (
    saturdayDate: string,
    isWorkingDay: boolean,
    sourceWeekday?: SourceWeekday
  ) => Promise<{ ok: boolean; error?: string }>;
  copyWeekdayToSaturday: (sourceWeekday: SourceWeekday) => Promise<{ ok: boolean; error?: string }>;
  addSpecialClass: (sc: Omit<SpecialClass, 'id'>) => { ok: boolean; error?: string };
  updateSpecialClass: (sc: SpecialClass) => { ok: boolean; error?: string };
  deleteSpecialClass: (id: string) => void;
  addAdditionalClasses: (
    subjectId: string,
    count: number,
    status: 'present' | 'absent'
  ) => Promise<{ ok: boolean; error?: string }>;
  updateSubjectInitialAttendance: (
    subjectId: string,
    initialAttended: number,
    initialConducted: number
  ) => void;
  addTimetableSlot: (slot: Omit<WeeklyTimetableSlot, 'id'>) => { ok: boolean; error?: string };
  updateTimetableSlot: (slot: WeeklyTimetableSlot) => Promise<{ ok: boolean; error?: string }>;
  deleteTimetableSlot: (slotId: string) => void;
  setTargetPercentage: (value: number) => void;
  addSubject: (subject: { code: string; name: string }) => void;
  updateSubject: (id: string, subject: { code: string; name: string }) => void;
  deleteSubject: (id: string) => void;
  resetTimetable: () => void;
  replaceAttendanceData: (data: {
    subjects: Subject[];
    timetableSlots: WeeklyTimetableSlot[];
    attendanceRecords: AttendanceRecord[];
    targetPercentage?: number;
  }) => void;
  resetAttendanceData: () => void;
}

const AttendanceContext = createContext<AttendanceContextValue | undefined>(undefined);

export function AttendanceProvider({ children }: { children: React.ReactNode }) {
  const { user, isConfigured } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS_MOCK);
  const [timetableSlots, setTimetableSlots] = useState<WeeklyTimetableSlot[]>(INITIAL_TIMETABLE_MOCK);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(
    INITIAL_ATTENDANCE_RECORDS_MOCK
  );
  const [timetableConfig, setTimetableConfig] = useState<TimetableConfig>(
    DEFAULT_TIMETABLE_CONFIG
  );
  const [specialClasses, setSpecialClasses] = useState<SpecialClass[]>([]);
  const [saturdayDecisions, setSaturdayDecisions] = useState<SaturdayDecision[]>([]);
  const [targetPercentage, setTargetPercentageState] = useState<number>(75);

  useEffect(() => {
    if (!isConfigured) return;
    if (!user) {
      setSubjects([]);
      setTimetableSlots([]);
      setAttendanceRecords([]);
      setTimetableConfig(DEFAULT_TIMETABLE_CONFIG);
      setSpecialClasses([]);
      setTargetPercentageState(75);
      return;
    }

    let cancelled = false;
    Promise.all([
      fetchSubjects(user.id),
      fetchTimetable(user.id),
      fetchAttendanceRecords(user.id),
      fetchAttendanceSettings(user.id),
      fetchTimetableConfig(user.id),
      fetchSpecialClasses(user.id),
      fetchSaturdayDecisions(user.id),
    ]).then(([subRes, ttRes, recRes, setRes, cfgRes, scRes, satRes]) => {
      if (cancelled) return;
      if (subRes.data) setSubjects(subRes.data);
      if (ttRes.data) setTimetableSlots(ttRes.data);
      if (recRes.data) setAttendanceRecords(recRes.data);
      if (setRes.data !== null) setTargetPercentageState(setRes.data);
      if (cfgRes.data) setTimetableConfig(cfgRes.data);
      if (scRes.data) setSpecialClasses(scRes.data);
      if (satRes.data) setSaturdayDecisions(satRes.data);
    });

    return () => {
      cancelled = true;
    };
  }, [isConfigured, user]);

  const overallStats = useMemo(
    () => calculateOverallAttendance(subjects, attendanceRecords, targetPercentage),
    [subjects, attendanceRecords, targetPercentage]
  );

  const subjectStats = useMemo(
    () =>
      subjects.map((subject) =>
        calculateSubjectAttendance(subject, attendanceRecords, targetPercentage)
      ),
    [subjects, attendanceRecords, targetPercentage]
  );

  const markAttendance: AttendanceContextValue['markAttendance'] = async ({
    date,
    slotId,
    subjectId,
    periodNumber,
    status,
    isExtraClass = false,
    specialClassId,
  }) => {
    let previousRecords: AttendanceRecord[] = [];

    setAttendanceRecords((prev) => {
      previousRecords = prev;
      const existingIndex = prev.findIndex(
        (r) => r.date === date && r.periodNumber === periodNumber
      );

      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          slotId,
          status,
          subjectId,
          periodNumber,
          isExtraClass,
          specialClassId,
        };
        return updated;
      }

      const newRecord: AttendanceRecord = {
        id: `rec-${date}-p${periodNumber}-${Date.now()}`,
        date,
        slotId,
        subjectId,
        periodNumber,
        status,
        isExtraClass,
        specialClassId,
      };
      return [...prev, newRecord];
    });

    if (isConfigured && user) {
      const res = await upsertAttendanceRecord(user.id, {
        date,
        subjectId,
        periodNumber,
        status,
        specialClassId,
      });
      if (res.error) {
        setAttendanceRecords(previousRecords);
        return { ok: false, error: res.error };
      }
    }

    return { ok: true };
  };

  const addAdditionalClasses: AttendanceContextValue['addAdditionalClasses'] = async (
    subjectId,
    count,
    status
  ) => {
    if (!Number.isInteger(count) || count <= 0) {
      return { ok: false, error: 'Enter a valid positive whole number of classes.' };
    }

    const target = subjects.find((s) => s.id === subjectId);
    if (!target) {
      return { ok: false, error: 'Selected subject not found.' };
    }

    const nextConducted = target.initialConducted + count;
    const nextAttended =
      status === 'present' ? target.initialAttended + count : target.initialAttended;

    if (isConfigured && user) {
      const res = await upsertSubjectInitials(user.id, subjectId, nextAttended, nextConducted);
      if (res.error) {
        return { ok: false, error: res.error };
      }
    }

    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subjectId
          ? { ...s, initialAttended: nextAttended, initialConducted: nextConducted }
          : s
      )
    );

    return { ok: true };
  };

  const updateSubjectInitialAttendance = (
    subjectId: string,
    initialAttended: number,
    initialConducted: number
  ) => {
    const safeConducted = Math.max(0, initialConducted);
    const safeAttended = Math.max(0, Math.min(initialAttended, safeConducted));
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subjectId
          ? { ...s, initialAttended: safeAttended, initialConducted: safeConducted }
          : s
      )
    );
    if (isConfigured && user) {
      upsertSubjectInitials(user.id, subjectId, safeAttended, safeConducted);
    }
  };

  const addTimetableSlot: AttendanceContextValue['addTimetableSlot'] = (slot) => {
    const duplicate = timetableSlots.some(
      (s) => s.weekday === slot.weekday && s.periodNumber === slot.periodNumber
    );
    if (duplicate) {
      return {
        ok: false,
        error: `Period P${slot.periodNumber} on ${slot.weekday} already has a scheduled class.`,
      };
    }
    const newSlot: WeeklyTimetableSlot = {
      ...slot,
      id: `slot-${slot.weekday.toLowerCase()}-${slot.periodNumber}-${Date.now()}`,
    };
    setTimetableSlots((prev) => [...prev, newSlot]);
    if (isConfigured && user) {
      createTimetablePeriod(user.id, slot).then((res) => {
        if (res.data) {
          setTimetableSlots((prev) =>
            prev.map((s) => (s.id === newSlot.id ? res.data! : s))
          );
        }
      });
    }
    return { ok: true };
  };

  const updateTimetableSlot: AttendanceContextValue['updateTimetableSlot'] = async (slot) => {
    const duplicate = timetableSlots.some(
      (s) =>
        s.id !== slot.id &&
        s.weekday === slot.weekday &&
        s.periodNumber === slot.periodNumber
    );
    if (duplicate) {
      return {
        ok: false,
        error: `Period P${slot.periodNumber} on ${slot.weekday} is already occupied.`,
      };
    }

    if (isConfigured && user) {
      const res = await updateTimetablePeriod(user.id, slot);
      if (res.error || !res.data) {
        return { ok: false, error: res.error ?? 'Failed to update timetable period.' };
      }
      setTimetableSlots((prev) => prev.map((s) => (s.id === slot.id ? res.data! : s)));
      return { ok: true };
    }

    setTimetableSlots((prev) => prev.map((s) => (s.id === slot.id ? slot : s)));
    return { ok: true };
  };

  const deleteTimetableSlot = (slotId: string) => {
    setTimetableSlots((prev) => prev.filter((s) => s.id !== slotId));
    if (isConfigured && user) {
      deleteTimetablePeriod(user.id, slotId);
    }
  };

  const setTargetPercentage = (value: number) => {
    const clamped = Math.max(1, Math.min(100, Math.round(value)));
    setTargetPercentageState(clamped);
    if (isConfigured && user) {
      saveAttendanceTarget(user.id, clamped);
    }
  };

  const addSubject = (subject: { code: string; name: string }) => {
    if (isConfigured && user) {
      createSubject(user.id, subject).then((res) => {
        if (res.data) setSubjects((prev) => [...prev, res.data!]);
      });
      return;
    }
    const newSub: Subject = {
      id: `sub-${Date.now()}`,
      code: subject.code.trim().toUpperCase(),
      name: subject.name.trim(),
      initialAttended: 0,
      initialConducted: 0,
    };
    setSubjects((prev) => [...prev, newSub]);
  };

  const updateSubject = (id: string, subject: { code: string; name: string }) => {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, code: subject.code.trim().toUpperCase(), name: subject.name.trim() }
          : s
      )
    );
    if (isConfigured && user) {
      updateSubjectRecord(user.id, id, subject);
    }
  };

  const deleteSubject = (id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    // Remove timetable slots referencing this subject, but preserve historical attendance records
    setTimetableSlots((prev) => prev.filter((slot) => slot.subjectId !== id));
    if (isConfigured && user) {
      deleteSubjectRecord(user.id, id);
    }
  };

  const resetTimetable = () => {
    setTimetableSlots([]);
    if (isConfigured && user) {
      clearTimetable(user.id);
    }
  };

  const updateTimetableConfig = (next: TimetableConfig) => {
    const previous = timetableConfig;
    setTimetableConfig(next);
    if (isConfigured && user) {
      upsertTimetableConfig(user.id, next).then((res) => {
        if (res.error) {
          setTimetableConfig(previous);
        }
      });
    }
  };

  const saveSaturdayDecision = async (
    saturdayDate: string,
    isWorkingDay: boolean,
    sourceWeekday?: SourceWeekday
  ): Promise<{ ok: boolean; error?: string }> => {
    const optimistic: SaturdayDecision = {
      id: `sat-${saturdayDate}`,
      saturdayDate,
      isWorkingDay,
      sourceWeekday: isWorkingDay ? sourceWeekday : undefined,
      confirmedAt: new Date().toISOString(),
    };
    setSaturdayDecisions((prev) => [
      ...prev.filter((d) => d.saturdayDate !== saturdayDate),
      optimistic,
    ]);
    if (!isConfigured || !user) return { ok: true };
    const res = await upsertSaturdayDecision(user.id, {
      saturdayDate,
      isWorkingDay,
      sourceWeekday,
    });
    if (res.error || !res.data) return { ok: false, error: res.error ?? 'Failed to save.' };
    setSaturdayDecisions((prev) => [
      ...prev.filter((d) => d.saturdayDate !== saturdayDate),
      res.data!,
    ]);
    return { ok: true };
  };

  const copyWeekdayToSaturday = async (
    sourceWeekday: SourceWeekday
  ): Promise<{ ok: boolean; error?: string }> => {
    const sourceSlots = timetableSlots.filter((s) => s.weekday === sourceWeekday);
    const existingSatSlots = timetableSlots.filter((s) => s.weekday === 'Sat');

    if (isConfigured && user) {
      for (const satSlot of existingSatSlots) {
        const delRes = await deleteTimetablePeriod(user.id, satSlot.id);
        if (delRes.error) return { ok: false, error: delRes.error };
      }
      const createdSatSlots: WeeklyTimetableSlot[] = [];
      for (const src of sourceSlots) {
        const createRes = await createTimetablePeriod(user.id, {
          weekday: 'Sat',
          periodNumber: src.periodNumber,
          subjectId: src.subjectId,
        });
        if (createRes.error || !createRes.data) {
          return { ok: false, error: createRes.error ?? 'Failed to copy period.' };
        }
        createdSatSlots.push(createRes.data);
      }
      setTimetableSlots((prev) => [
        ...prev.filter((s) => s.weekday !== 'Sat'),
        ...createdSatSlots,
      ]);
      return { ok: true };
    }

    const localSatSlots: WeeklyTimetableSlot[] = sourceSlots.map((src) => ({
      ...src,
      id: `local-sat-${src.periodNumber}-${Date.now()}`,
      weekday: 'Sat',
    }));
    setTimetableSlots((prev) => [
      ...prev.filter((s) => s.weekday !== 'Sat'),
      ...localSatSlots,
    ]);
    return { ok: true };
  };

  const addSpecialClass: AttendanceContextValue['addSpecialClass'] = (sc) => {
    const duplicate = specialClasses.some(
      (item) => item.classDate === sc.classDate && item.periodNumber === sc.periodNumber
    );
    if (duplicate) {
      return {
        ok: false,
        error: `An additional class already exists on ${sc.classDate} for P${sc.periodNumber}.`,
      };
    }

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
    const weekday = dayNames[new Date(`${sc.classDate}T00:00:00`).getDay()];
    const regularConflict = timetableSlots.some(
      (slot) => slot.weekday === weekday && slot.periodNumber === sc.periodNumber
    );
    if (regularConflict) {
      return {
        ok: false,
        error: `A regular class is already scheduled for P${sc.periodNumber} on ${weekday}. Mark that class directly instead.`,
      };
    }

    if (isConfigured && user) {
      createSpecialClassRecord(user.id, sc).then((res) => {
        if (res.data) {
          setSpecialClasses((prev) => [...prev, res.data!]);
        }
      });
      return { ok: true };
    }

    const created: SpecialClass = {
      ...sc,
      id: `sc-${sc.classDate}-${sc.periodNumber}-${Date.now()}`,
    };
    setSpecialClasses((prev) => [...prev, created]);
    return { ok: true };
  };

  const updateSpecialClass: AttendanceContextValue['updateSpecialClass'] = (sc) => {
    const duplicate = specialClasses.some(
      (item) =>
        item.id !== sc.id &&
        item.classDate === sc.classDate &&
        item.periodNumber === sc.periodNumber
    );
    if (duplicate) {
      return {
        ok: false,
        error: `Another special class already exists on ${sc.classDate} for P${sc.periodNumber}.`,
      };
    }

    const previous = specialClasses;
    setSpecialClasses((prev) => prev.map((item) => (item.id === sc.id ? sc : item)));
    if (isConfigured && user) {
      updateSpecialClassRecord(user.id, sc).then((res) => {
        if (res.error) {
          setSpecialClasses(previous);
        }
      });
    }
    return { ok: true };
  };

  const deleteSpecialClass = (id: string) => {
    setSpecialClasses((prev) => prev.filter((item) => item.id !== id));
    // Preserve historical attendanceRecords; only clear specialClassId link
    setAttendanceRecords((prev) =>
      prev.map((r) => (r.specialClassId === id ? { ...r, specialClassId: undefined } : r))
    );
    if (isConfigured && user) {
      deleteSpecialClassRecord(user.id, id);
    }
  };

  const replaceAttendanceData: AttendanceContextValue['replaceAttendanceData'] = (data) => {
    setSubjects(data.subjects);
    setTimetableSlots(data.timetableSlots);
    setAttendanceRecords(data.attendanceRecords);
    if (typeof data.targetPercentage === 'number') {
      setTargetPercentage(data.targetPercentage);
    }
  };

  const resetAttendanceData = () => {
    setSubjects([]);
    setTimetableSlots([]);
    setAttendanceRecords([]);
    setTargetPercentageState(75);
  };

  return (
    <AttendanceContext.Provider
      value={{
        subjects,
        timetableSlots,
        attendanceRecords,
        timetableConfig,
        specialClasses,
        saturdayDecisions,
        targetPercentage,
        overallStats,
        subjectStats,
        markAttendance,
        updateTimetableConfig,
        saveSaturdayDecision,
        copyWeekdayToSaturday,
        addSpecialClass,
        updateSpecialClass,
        addAdditionalClasses,
        deleteSpecialClass,
        updateSubjectInitialAttendance,
        addTimetableSlot,
        updateTimetableSlot,
        deleteTimetableSlot,
        setTargetPercentage,
        addSubject,
        updateSubject,
        deleteSubject,
        resetTimetable,
        replaceAttendanceData,
        resetAttendanceData,
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendance(): AttendanceContextValue {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error('useAttendance must be used within an AttendanceProvider');
  }
  return context;
}
