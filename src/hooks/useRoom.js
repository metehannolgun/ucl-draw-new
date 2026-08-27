import { useCallback, useEffect, useState } from 'react';
import { isConfigured, roomCode, supabase } from '../lib/supabase.js';

const mapMember = (row) => ({ roomId: row.room_id, userId: row.user_id, displayName: row.display_name, joinedAt: row.joined_at });
const friendlyError = (message = '') => {
  if (message.includes('ROOM_FULL')) return 'Oda dolu. Dört kişi zaten katıldı.';
  if (message.includes('NAME_TAKEN')) return 'Bu isim odada kullanılıyor.';
  if (message.includes('ROOM_NOT_FOUND')) return 'Oda bulunamadı.';
  return 'Bir sorun oluştu. Tekrar dene.';
};

export function useRoom() {
  const [authUser, setAuthUser] = useState(null);
  const [member, setMember] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(isConfigured);
  const [error, setError] = useState('');

  const refreshRoom = useCallback(async (currentMember = member) => {
    if (!currentMember) return;
    const { data, error: queryError } = await supabase.from('room_members').select('*').eq('room_id', currentMember.roomId).order('joined_at');
    if (queryError) throw queryError;
    setMembers(data.map(mapMember));
  }, [member]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    (async () => {
      let { data } = await supabase.auth.getSession();
      if (!data.session) ({ data } = await supabase.auth.signInAnonymously());
      const user = data.session?.user ?? data.user;
      if (!active) return;
      setAuthUser(user);
      const { data: membershipData } = await supabase.rpc('get_my_membership', { p_join_code: roomCode });
      const membership = Array.isArray(membershipData) ? membershipData[0] : membershipData;
      if (membership) {
        const mapped = mapMember(membership);
        setMember(mapped);
        await refreshRoom(mapped);
      }
      setLoading(false);
    })().catch(() => active && (setError('Oturum açılamadı.'), setLoading(false)));
    return () => { active = false; };
  }, [refreshRoom]);

  useEffect(() => {
    if (!member) return;
    const channel = supabase.channel(`room-${member.roomId}`).on('postgres_changes', { event: '*', schema: 'public', table: 'room_members', filter: `room_id=eq.${member.roomId}` }, () => refreshRoom()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [member, refreshRoom]);

  async function joinRoom(displayName) {
    setError(''); setLoading(true);
    const { data, error: rpcError } = await supabase.rpc('join_room', { p_join_code: roomCode, p_display_name: displayName.trim() });
    if (rpcError) { setError(friendlyError(rpcError.message)); setLoading(false); return; }
    const mapped = mapMember(Array.isArray(data) ? data[0] : data);
    setMember(mapped); await refreshRoom(mapped); setLoading(false);
  }

  return { authUser, member, members, loading, error, joinRoom, refreshRoom };
}
