import { useState, useEffect, useCallback } from 'react';
import { Niche } from '../types';
import { supabase } from '../lib/supabaseClient';

export const useNiches = (isAuthed: boolean) => {
  const [niches, setNiches] = useState<Niche[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNiches = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('niches').select('*').order('name');
      if (error) throw error;
      setNiches(data || []);
    } catch (error) {
      console.error('Error fetching niches:', error);
    } finally {
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    if (isAuthed) {
        fetchNiches();
    }
  }, [isAuthed, fetchNiches]);


  const addNiche = async (nicheData: Omit<Niche, 'id' | 'created_at' | 'created_by'>, userId: string): Promise<Niche | null> => {
    try {
        const { data, error } = await supabase
            .from('niches')
            .insert({ ...nicheData, created_by: userId })
            .select()
            .single();
        if (error) throw error;
        setNiches(prev => [...prev, data].sort((a,b) => a.name.localeCompare(b.name)));
        return data;
    } catch(error) {
        console.error('Error adding niche:', error);
        return null;
    }
  };

  const updateNiche = async (id: number, updatedData: Omit<Niche, 'id' | 'created_at' | 'created_by'>) => {
    try {
        const { data, error } = await supabase
            .from('niches')
            .update(updatedData)
            .eq('id', id)
            .select()
            .single();
        if (error) throw error;
        setNiches(prev => prev.map(niche => (niche.id === id ? data : niche)));
    } catch(error) {
        console.error('Error updating niche:', error);
    }
  };

  const deleteNiche = async (id: number) => {
    try {
        const { error } = await supabase.from('niches').delete().eq('id', id);
        if (error) throw error;
        setNiches(prev => prev.filter(niche => niche.id !== id));
    } catch(error) {
        console.error('Error deleting niche:', error);
    }
  };

  return {
    niches,
    loading,
    addNiche,
    updateNiche,
    deleteNiche,
  };
};
