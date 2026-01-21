import { useState, useEffect, useCallback, useRef } from 'react';
import { ServicesEngagementsBoard } from '@api/BoardSDK.js';

export const useEngagements = () => {
  const [engagements, setEngagements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const requestSeq = useRef(0);

  const fetchEngagements = useCallback(async () => {
    const requestId = ++requestSeq.current;
    try {
      setLoading(true);
      setError(null);
      
      const board = new ServicesEngagementsBoard();
      
      // Fetch all engagements with pagination
      let allEngagements = [];
      let cursor = null;
      
      do {
        const result = await board.items()
          .withColumns([
            'contractStatus',
            'contractValue',
            'scopeOfWork',
            'engagementTimeline',
            'region',
            'clientContact',
            'assignedTeam'
          ])
          .withPagination(cursor ? { cursor } : { limit: 100 })
          .execute();
        
        allEngagements = [...allEngagements, ...result.items];
        cursor = result.cursor;
      } while (cursor);
      
      if (requestSeq.current === requestId) {
        setEngagements(allEngagements);
      }
    } catch (err) {
      console.error('Failed to fetch engagements:', err);
      if (requestSeq.current === requestId) {
        setError(err.message || 'Failed to load engagements');
      }
    } finally {
      if (requestSeq.current === requestId) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchEngagements();
  }, [fetchEngagements]);

  return {
    engagements,
    loading,
    error,
    refresh: fetchEngagements
  };
};
