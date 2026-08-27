import { useState } from 'react';
export default function JoinRoom({ onJoin, loading, error }) {
  const [name, setName] = useState('');
  const valid = name.trim().length >= 2 && name.trim().length <= 24;
  return <section className="panel join-card"><span className="kicker">ÖZEL ODA · 4 KİŞİ</span><h1>Tahminini yap.<br/><em>Son sözün olsun.</em></h1><p>16 maç için 0, 1 veya 3 puan seç. Gönderdikten sonra değişiklik yok.</p><form onSubmit={(e) => { e.preventDefault(); if (valid) onJoin(name); }}><label htmlFor="name">Görünen adın</label><input id="name" maxLength="24" value={name} onChange={(e) => setName(e.target.value)} placeholder="Örn. Metehan" autoComplete="nickname"/><button className="primary" disabled={!valid || loading}>{loading ? 'Katılınıyor…' : 'Odaya katıl →'}</button>{error && <p className="error" role="alert">{error}</p>}</form></section>;
}
