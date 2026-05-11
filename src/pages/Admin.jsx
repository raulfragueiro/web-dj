import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Settings, Play, Check, Trash2, Plus } from 'lucide-react';
import djvaqueLogo from '../assets/djvaque.png';
import denisLogo from '../assets/denis.png';

export default function Admin() {
  const [events, setEvents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [djs, setDjs] = useState([]);
  const [newEventName, setNewEventName] = useState('');
  const [selectedDjs, setSelectedDjs] = useState([]);
  const [activeTab, setActiveTab] = useState('requests');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let channel;

    const init = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          navigate('/login');
          return;
        }
        
        setUser(session.user);
        await Promise.all([fetchEvents(), fetchRequests(), fetchDjs()]);
        
        channel = supabase
          .channel('public:requests')
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'requests' }, payload => {
            setRequests(current => [payload.new, ...current]);
          })
          .subscribe();

      } catch (err) {
        console.error("Error inicializando admin:", err);
      } finally {
        setLoading(false);
      }
    };

    init();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (loading) {
    return <div className="app-container text-center mt-4">Verificando acceso...</div>;
  }

  async function fetchDjs() {
    const { data, error } = await supabase.from('djs').select('*');
    if (error) {
      console.error("Error fetching DJs:", error);
      alert("Error cargando DJs: " + error.message);
    }
    if (data) setDjs(data);
  }

  async function fetchEvents() {
    const { data, error } = await supabase
      .from('events')
      .select('*, event_djs(dj_id, djs(name))')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error("Error fetching events:", error);
      alert("Error cargando eventos: " + error.message);
    }
    if (data) setEvents(data);
  }

  async function fetchRequests() {
    const { data, error } = await supabase.from('requests').select('*').order('created_at', { ascending: false }).limit(50);
    if (error) {
      console.error("Error fetching requests:", error);
      alert("Error cargando peticiones: " + error.message);
    }
    if (data) setRequests(data);
  }

  async function createEvent(e) {
    e.preventDefault();
    if (!newEventName || selectedDjs.length === 0) {
      alert("Pon un nombre y selecciona al menos un DJ");
      return;
    }

    const { data: eventData, error: eventError } = await supabase
      .from('events')
      .insert([{ name: newEventName, is_active: true }])
      .select();

    if (eventError) {
      alert("Error creando evento: " + eventError.message);
      return;
    }

    if (eventData) {
      const eventId = eventData[0].id;
      const junctionData = selectedDjs.map(djId => ({ event_id: eventId, dj_id: djId }));
      const { error: junctionError } = await supabase.from('event_djs').insert(junctionData);
      
      if (junctionError) {
        alert("Error asignando DJs: " + junctionError.message);
      } else {
        setNewEventName('');
        setSelectedDjs([]);
        fetchEvents();
      }
    }
  }

  function toggleDjSelection(djId) {
    if (selectedDjs.includes(djId)) {
      setSelectedDjs(selectedDjs.filter(id => id !== djId));
    } else {
      setSelectedDjs([...selectedDjs, djId]);
    }
  }

  async function toggleEventStatus(id, currentStatus) {
    await supabase.from('events').update({ is_active: !currentStatus }).eq('id', id);
    fetchEvents();
  }

  async function updateRequestStatus(id, status) {
    await supabase.from('requests').update({ status }).eq('id', id);
    fetchRequests();
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <img src={djvaqueLogo} alt="DJ Vaque" style={{ height: '50px', filter: 'drop-shadow(0 0 5px var(--primary))' }} />
          <img src={denisLogo} alt="Denis" style={{ height: '50px', filter: 'drop-shadow(0 0 5px var(--secondary))' }} />
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>Cerrar Sesión</button>
          <button 
            className={`btn ${activeTab === 'requests' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('requests')}
            style={{ padding: '0.5rem 1rem' }}
          >
            Peticiones
          </button>
          <button 
            className={`btn ${activeTab === 'events' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('events')}
            style={{ padding: '0.5rem 1rem' }}
          >
            Eventos
          </button>
        </div>
      </div>

      {activeTab === 'events' && (
        <div className="glass-card mb-8">
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Settings size={24} color="var(--primary)" /> Gestionar Eventos
          </h2>
          
          <form onSubmit={createEvent} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Nombre del nuevo evento..." 
                value={newEventName}
                onChange={(e) => setNewEventName(e.target.value)}
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-primary"><Plus size={20} /> Crear Evento</button>
            </div>
            
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
              <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>¿Qué DJs pinchan?</p>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {djs.map(dj => (
                  <label key={dj.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={selectedDjs.includes(dj.id)} 
                      onChange={() => toggleDjSelection(dj.id)}
                    />
                    {dj.name}
                  </label>
                ))}
                {djs.length === 0 && <span style={{ fontSize: '0.8rem', color: 'var(--secondary)' }}>¡No hay DJs creados en la base de datos!</span>}
              </div>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {events.map(ev => (
              <div key={ev.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <div>
                  <h3 style={{ margin: '0 0 0.25rem 0' }}>{ev.name}</h3>
                  <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.8rem', color: 'var(--primary)' }}>
                    DJs: {ev.event_djs?.map(ed => ed.djs?.name).join(', ') || 'Sin DJs'}
                  </p>
                  <span style={{ fontSize: '0.8rem', color: ev.is_active ? 'var(--primary)' : 'var(--text-muted)' }}>
                    {ev.is_active ? 'ACTIVO' : 'INACTIVO'}
                  </span>
                </div>
                <button 
                  className={`btn ${ev.is_active ? 'btn-danger' : 'btn-secondary'}`}
                  style={{ padding: '0.5rem 1rem' }}
                  onClick={() => toggleEventStatus(ev.id, ev.is_active)}
                >
                  {ev.is_active ? 'Desactivar' : 'Activar'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="glass-card">
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Play size={24} color="var(--primary)" /> Peticiones en Vivo
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {requests.map(req => (
              <div key={req.id} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                padding: '1rem', 
                background: req.status === 'played' ? 'rgba(0, 240, 255, 0.05)' : 'rgba(255,255,255,0.05)', 
                borderLeft: req.status === 'pending' ? '4px solid var(--secondary)' : '4px solid var(--primary)',
                borderRadius: '8px' 
              }}>
                <div>
                  <h3 style={{ margin: '0 0 0.25rem 0', color: req.status === 'played' ? 'var(--text-muted)' : 'white' }}>
                    {req.song_title} {req.artist && <span style={{ color: 'var(--primary)', fontSize: '0.9rem' }}>- {req.artist}</span>}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Pedido por: {req.user_name || 'Anónimo'}
                  </p>
                  {req.song_link && (
                    <a 
                      href={req.song_link} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}
                    >
                      🔗 Abrir Enlace
                    </a>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {req.status !== 'played' && (
                    <button 
                      className="btn btn-primary"
                      style={{ padding: '0.5rem', borderRadius: '50%' }}
                      onClick={() => updateRequestStatus(req.id, 'played')}
                      title="Marcar como puesta"
                    >
                      <Check size={18} />
                    </button>
                  )}
                  <button 
                    className="btn btn-danger"
                    style={{ padding: '0.5rem', borderRadius: '50%' }}
                    onClick={() => updateRequestStatus(req.id, 'rejected')}
                    title="Descartar"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
            {requests.length === 0 && (
              <p className="text-center" style={{ color: 'var(--text-muted)' }}>No hay peticiones todavía. ¡Comparte el QR!</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
