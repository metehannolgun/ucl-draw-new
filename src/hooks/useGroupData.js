import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { rankMembers } from '../lib/predictions.js';

export function useGroupData(roomId, members, userId) {
  const [submissions, setSubmissions] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => {
    if (!roomId) return;
    const [s, p, r] = await Promise.all([
      supabase.from('prediction_submissions').select('*').eq('room_id', roomId),
      supabase.from('predictions').select('*').eq('room_id', roomId),
      supabase.from('match_results').select('*').eq('room_id', roomId),
    ]);
    if (s.error) throw s.error;
    setSubmissions(s.data.map((x) => ({ userId: x.user_id, submittedAt: x.submitted_at })));
    setPredictions((p.data ?? []).map((x) => ({ userId: x.user_id, matchId: x.match_id, predictedPoints: x.predicted_points })));
    setResults((r.data ?? []).map((x) => ({ matchId: x.match_id, actualPoints: x.actual_points })));
  }, [roomId]);
  useEffect(() => { refresh().catch(() => {}); }, [refresh]);
  useEffect(() => {
    if (!roomId) return;
    const channel = supabase.channel(`data-${roomId}`).on('postgres_changes', { event: '*', schema: 'public' }, (event) => {
      if (event.new?.room_id === roomId || event.old?.room_id === roomId) refresh();
    }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [roomId, refresh]);
  const submitted = submissions.some((x) => x.userId === userId);
  async function submit(draft) {
    setBusy(true);
    const payload = Object.entries(draft).map(([matchId, predictedPoints]) => ({ matchId, predictedPoints }));
    const { error } = await supabase.rpc('submit_predictions', { p_room_id: roomId, p_predictions: payload });
    setBusy(false); if (error) throw error; localStorage.removeItem(`ucl-predictions:${roomId}:${userId}`); await refresh();
  }
  async function setResult(matchId, actualPoints) {
    const { error } = await supabase.rpc('set_match_result', { p_room_id: roomId, p_match_id: matchId, p_actual_points: actualPoints });
    if (error) throw error; await refresh();
  }
  const leaderboard = useMemo(() => rankMembers({ members, submissions, predictions, results }), [members, submissions, predictions, results]);
  return { submissions, predictions, results, submitted, busy, submit, setResult, leaderboard };
}
