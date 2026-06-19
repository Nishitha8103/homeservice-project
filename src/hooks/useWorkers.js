import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabase';
import { useAuth } from '../contexts/AuthContext';

export const useWorkers = (profession = null) => {
  const { user } = useAuth();
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchWorkers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('profiles')
        .select('*')
        .eq('role', 'worker')
        .eq('status', 'approved'); // Only show approved workers

      // Location filtering for customers (Filter by State only from backend)
      if (user && user.role === 'customer' && user.state) {

        query = query.eq('state', user.state);
      }

      // If profession is provided, filter by profession
      if (profession) {
        const normalizedProfession = profession.charAt(0).toUpperCase() + profession.slice(1).toLowerCase();
        query = query.eq('profession', normalizedProfession);
      }

      const { data: profileData, error: fetchError } = await query;

      if (fetchError) {
        console.error('Error fetching workers:', fetchError);
        setError(fetchError.message);

        // Fallback to localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const workersList = users.filter(u => u.role === 'worker');
        const filtered = profession
          ? workersList.filter(w => w.profession?.toLowerCase() === profession.toLowerCase())
          : workersList;
        setWorkers(mapWorkers(filtered));
      } else if (profileData) {
        // Fetch worker profiles for each worker to get profile images
        const workerIds = profileData.map(p => p.id);
        const { data: workerProfileData } = await supabase
          .from('worker_profiles')
          .select('*')
          .in('user_id', workerIds);

        // Combine data from both tables
        const combinedData = profileData.map(profile => {
          const workerProfile = workerProfileData?.find(wp => wp.user_id === profile.id);
          return {
            ...profile,
            workerProfile: workerProfile
          };
        });

        setWorkers(mapWorkers(combinedData));
      }
    } catch (err) {
      console.error('Error fetching workers:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [profession, user]);

  // Map Supabase data to worker format
  const mapWorkers = (data) => {
    return data.map(combinedData => {
      const profile = combinedData;
      const workerProfile = combinedData.workerProfile;

      return {
        id: profile.id,
        username: workerProfile?.full_name || profile.full_name || profile.username || profile.email?.split('@')[0] || 'Worker',
        profession: workerProfile?.profession || profile.profession,
        state: profile.state || '',
        district: profile.district || '',
        profileImage: workerProfile?.profile_image || profile.profile_image || profile.profileImage || '',
        email: profile.email,
        contact: workerProfile?.contact || profile.contact || '',
        services: workerProfile?.services || profile.services || '',
        availability: workerProfile?.availability !== undefined ? workerProfile.availability : (profile.availability !== undefined ? profile.availability : true),
        age: workerProfile?.age || profile.age || '',
        availabilityStart: workerProfile?.availability_start || profile.availability_start || '09:00',
        availabilityEnd: workerProfile?.availability_end || profile.availability_end || '17:00',
      };
    });
  };

  useEffect(() => {
    fetchWorkers();

    // Set up real-time subscription using Supabase
    const setupSubscription = async () => {
      try {
        let channel = supabase
          .channel(`workers-${profession || 'all'}`)
          .on(
            'postgres_changes',
            {
              event: '*', // Listen to all events (INSERT, UPDATE, DELETE)
              schema: 'public',
              table: 'profiles',
              filter: profession ? `profession=eq.${profession.charAt(0).toUpperCase() + profession.slice(1).toLowerCase()}` : undefined,
            },
            (payload) => {
              console.log('Received real-time update:', payload);

              // Refetch workers when changes are detected
              if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE' || payload.eventType === 'DELETE') {
                fetchWorkers();
              }
            }
          )
          .subscribe((status) => {
            if (status === 'SUBSCRIBED') {
              console.log('Subscribed to worker updates');
            } else if (status === 'CHANNEL_ERROR') {
              console.error('Channel error');
            } else if (status === 'CLOSED') {
              console.log('Subscription closed');
            }
          });

        return () => {
          supabase.removeChannel(channel);
        };
      } catch (err) {
        console.error('Error setting up subscription:', err);
      }
    };

    const unsubscribe = setupSubscription();

    // Also listen for custom events from worker profile updates
    const handleUserUpdated = () => {
      fetchWorkers();
    };

    window.addEventListener('userUpdated', handleUserUpdated);

    return () => {
      unsubscribe?.then(fn => fn?.());
      window.removeEventListener('userUpdated', handleUserUpdated);
    };
  }, [profession, fetchWorkers]);

  const refetch = useCallback(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  return { workers, loading, error, refetch };
};
