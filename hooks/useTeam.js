import { useState, useEffect, useCallback, useRef } from 'react';
import { ServicesTeamOnboardingBoard } from '@api/BoardSDK.js';

export const useTeam = () => {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const requestSeq = useRef(0);

  const fetchTeam = useCallback(async () => {
    const requestId = ++requestSeq.current;
    try {
      setLoading(true);
      setError(null);
      
      const board = new ServicesTeamOnboardingBoard();
      
      // Fetch all team members with pagination
      let allTeam = [];
      let cursor = null;
      
      do {
        const result = await board.items()
          .withColumns([
            'role',
            'onboardingStatus',
            'primarySkillset',
            'availabilityDate',
            'hourlyRate',
            'activeEngagements'
          ])
          .withPagination(cursor ? { cursor } : { limit: 100 })
          .execute();
        
        allTeam = [...allTeam, ...result.items];
        cursor = result.cursor;
      } while (cursor);
      
      if (requestSeq.current === requestId) {
        setTeam(allTeam);
      }
    } catch (err) {
      console.error('Failed to fetch team:', err);
      if (requestSeq.current === requestId) {
        setError(err.message || 'Failed to load team members');
      }
    } finally {
      if (requestSeq.current === requestId) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchTeam();
  }, [fetchTeam]);

  return {
    team,
    loading,
    error,
    refresh: fetchTeam
  };
};
