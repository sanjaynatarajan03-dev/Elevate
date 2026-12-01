import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/context/AuthContext';
import { fetchProfile, upsertProfile } from '@/services/profileService';

export interface StudentProfile {
  name: string;
  collegeName: string;
  department: string;
  academicYear: string;
  bio: string;
}

const PROFILE_STORAGE_KEY = '@elevate/profile';

export const DEFAULT_PROFILE: StudentProfile = {
  name: 'Student',
  collegeName: 'University Name',
  department: 'Department',
  academicYear: 'Year 1',
  bio: '',
};

interface ProfileContextValue {
  profile: StudentProfile;
  updateProfile: (next: StudentProfile) => void;
  resetProfile: () => void;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { user, isConfigured } = useAuth();
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    if (isConfigured && user) {
      fetchProfile(user.id).then((res) => {
        if (res.data) {
          const meta = user.user_metadata ?? {};
          const needsSeed =
            !res.data.collegeName &&
            !res.data.department &&
            (meta.full_name || meta.college || meta.department || meta.academic_year);

          if (needsSeed) {
            const seeded: StudentProfile = {
              name: String(meta.full_name || res.data.name || 'Student'),
              collegeName: String(meta.college || ''),
              department: String(meta.department || ''),
              academicYear: String(meta.academic_year || ''),
              bio: res.data.bio ?? '',
            };
            setProfile(seeded);
            upsertProfile(user.id, seeded);
          } else {
            setProfile(res.data);
          }
        }
      });
      return;
    }

    AsyncStorage.getItem(PROFILE_STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StudentProfile>;
          setProfile({ ...DEFAULT_PROFILE, ...parsed });
        }
      })
      .catch(() => {});
  }, [isConfigured, user]);

  const updateProfile = (next: StudentProfile) => {
    const cleaned: StudentProfile = {
      name: next.name.trim() || DEFAULT_PROFILE.name,
      collegeName: next.collegeName.trim(),
      department: next.department.trim(),
      academicYear: next.academicYear.trim(),
      bio: next.bio.trim(),
    };
    setProfile(cleaned);
    AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(cleaned)).catch(() => {});
    if (isConfigured && user) {
      upsertProfile(user.id, cleaned);
    }
  };

  const resetProfile = () => {
    setProfile(DEFAULT_PROFILE);
    AsyncStorage.removeItem(PROFILE_STORAGE_KEY).catch(() => {});
  };

  return (
    <ProfileContext.Provider value={{ profile, updateProfile, resetProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextValue {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}
