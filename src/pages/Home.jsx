import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Music, ArrowRight } from 'lucide-react';
import djvaqueLogo from '../assets/djvaque.png';
import denisLogo from '../assets/denis.png';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchActiveEvents();
  }, []);

  const fetchActiveEvents = async () => {
    try {
      // For now, let's just get the most recent active event
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEvents(data || []);
    } catch (err) {
      console.error("Error fetching events:", err);
      alert("Error al cargar eventos: " + (err.message || "Verifica la consola"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <img src={djvaqueLogo} alt="DJ Vaque" style={{ height: '80px', filter: 'drop-shadow(0 0 10px var(--primary))' }} />
          <img src={denisLogo} alt="Denis" style={{ height: '80px', filter: 'drop-shadow(0 0 10px var(--secondary))' }} />
        </div>
        <h1 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Pide tu Canción</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Selecciona el evento actual para enviar tus peticiones al DJ</p>
      </div>

      <div className="w-full" style={{ maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {loading ? (
          <div className="glass-card text-center">Cargando eventos...</div>
        ) : events.length === 0 ? (
          <div className="glass-card text-center">
            <h3>No hay eventos activos ahora mismo</h3>
            <p style={{ color: 'var(--text-muted)' }}>El DJ no está recibiendo peticiones en este momento.</p>
          </div>
        ) : (
          events.map(event => (
            <div 
              key={event.id} 
              className="glass-card" 
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
              onClick={() => navigate(`/event/${event.id}`)}
            >
              <div>
                <h3 style={{ marginBottom: '0.25rem' }}>{event.name}</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px' }}>EN DIRECTO</span>
              </div>
              <ArrowRight color="var(--primary)" />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
