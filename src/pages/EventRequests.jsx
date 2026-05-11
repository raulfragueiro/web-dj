import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Send, Music, User, ArrowLeft, CheckCircle } from 'lucide-react';
import djvaqueLogo from '../assets/djvaque.png';
import denisLogo from '../assets/denis.png';

const LOGO_MAP = {
  'djvaque.png': djvaqueLogo,
  'denis.png': denisLogo
};

export default function EventRequests() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [songTitle, setSongTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [songLink, setSongLink] = useState('');
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    const { data } = await supabase
      .from('events')
      .select('*, event_djs(djs(name, image_name))')
      .eq('id', id)
      .single();
    if (data) setEvent(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!songTitle) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('requests')
        .insert([
          { 
            event_id: id, 
            song_title: songTitle, 
            artist: artist, 
            song_link: songLink,
            user_name: userName,
            status: 'pending'
          }
        ]);

      if (error) throw error;
      
      setSuccess(true);
      setSongTitle('');
      setArtist('');
      setSongLink('');
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      console.error("Error submitting request:", err);
      alert("Hubo un error al enviar tu petición.");
    } finally {
      setLoading(false);
    }
  };

  if (!event) return <div className="app-container text-center mt-4">Cargando...</div>;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <button 
        onClick={() => navigate('/')} 
        style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginBottom: '2rem' }}
      >
        <ArrowLeft size={20} /> Volver
      </button>

      <div className="glass-card mb-8" style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '1.5rem' }}>
          {event.event_djs?.map((ed, idx) => (
            ed.djs?.image_name && LOGO_MAP[ed.djs.image_name] && (
              <img 
                key={idx}
                src={LOGO_MAP[ed.djs.image_name]} 
                alt={ed.djs.name} 
                style={{ height: '60px', filter: 'drop-shadow(0 0 8px var(--primary))' }} 
              />
            )
          ))}
        </div>
        <h2 className="text-gradient" style={{ marginBottom: '0.5rem' }}>{event.name}</h2>
        <p style={{ color: 'var(--text-muted)' }}>Manda tu petición directamente a la cabina del DJ.</p>
      </div>

      <div className="glass-card">
        {success ? (
          <div className="text-center animate-fade-in" style={{ padding: '2rem 0' }}>
            <CheckCircle size={64} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
            <h3>¡Petición enviada!</h3>
            <p style={{ color: 'var(--text-muted)' }}>El DJ ha recibido tu sugerencia.</p>
            <button className="btn btn-secondary mt-4" onClick={() => setSuccess(false)}>
              Enviar otra canción
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label">
                <Music size={16} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '4px' }}/>
                Canción *
              </label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Ej. Tití Me Preguntó" 
                value={songTitle}
                onChange={(e) => setSongTitle(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label">Artista (Opcional)</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Ej. Bad Bunny" 
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label className="input-label">🔗 Enlace YouTube/Spotify (Opcional)</label>
              <input 
                type="url" 
                className="input-field" 
                placeholder="https://..." 
                value={songLink}
                onChange={(e) => setSongLink(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label className="input-label">
                <User size={16} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '4px' }}/>
                Tu Nombre (Opcional)
              </label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Para que el DJ sepa quién la pide" 
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              <Send size={20} />
              {loading ? 'Enviando...' : 'Enviar Petición'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
