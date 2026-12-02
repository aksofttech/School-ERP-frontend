import { useState, useEffect, useCallback } from 'react';
import { statsService, DashboardStats } from '@/services/stats.service';
import { useAuthContext } from '@/contexts/AuthContext';

export function useStats() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuthContext();

    const fetchStats = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await statsService.getStats(user?.role);
            setStats(data);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch statistics');
        } finally {
            setLoading(false);
        }
    }, [user?.role]);

    useEffect(() => {
        if (user) {
            fetchStats();
        }
    }, [user, fetchStats]);

    return { stats, loading, error, refetch: fetchStats };
}
