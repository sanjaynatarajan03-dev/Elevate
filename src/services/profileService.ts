import { supabase } from '@/lib/supabase';
import { StudentProfile } from '@/context/ProfileContext';
import { errResult, okResult, ServiceResult } from './serviceTypes';

export async function fetchProfile(userId: string): Promise<ServiceResult<StudentProfile>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('profiles')
    .select('full_name, college, department, academic_year, bio')
    .eq('id', userId)
    .maybeSingle();

  if (error) return errResult(error.message);
  if (!data) return okResult({ name: 'Student', collegeName: '', department: '', academicYear: '', bio: '' });

  return okResult({
    name: data.full_name,
    collegeName: data.college,
    department: data.department,
    academicYear: data.academic_year,
    bio: data.bio,
  });
}

export async function upsertProfile(
  userId: string,
  profile: StudentProfile
): Promise<ServiceResult<StudentProfile>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase.from('profiles').upsert({
    id: userId,
    full_name: profile.name,
    college: profile.collegeName,
    department: profile.department,
    academic_year: profile.academicYear,
    bio: profile.bio,
    updated_at: new Date().toISOString(),
  });

  if (error) return errResult(error.message);
  return okResult(profile);
}
