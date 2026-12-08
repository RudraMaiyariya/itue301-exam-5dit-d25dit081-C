import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const STATUS_PILL_STYLES = {
  booked: { bg: '#DBEAFE', text: '#1E40AF', border: '#93C5FD' },
  'in-transit': { bg: '#FFEDD5', text: '#9A3412', border: '#FDBA74' },
  'out-for-delivery': { bg: '#F3E8FF', text: '#6B21A8', border: '#D8B4FE' },
  delivered: { bg: '#DCFCE7', text: '#166534', border: '#86EFAC' },
  cancelled: { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' },
};

const AgentPanel = () => {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    const loadDispatchData = async () => {
      try {
        const [parcelRes, hubRes] = await Promise.all([
          apiRequest('/parcels', { token }),
          apiRequest('/hubs'),
        ]);
        if (!active) return;
        setParcels(parcelRes.parcels || []);
        setHubs(hubRes.hubs || []);
      } catch (err) {
        if (active) setMessage(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDispatchData();
    return () => {
      active = false;
    };
  }, [token]);

  const advanceStatus = async (parcel) => {
    const idx = STATUS_FLOW.indexOf(parcel.status);
    if (idx === -1 || idx >= STATUS_FLOW.length - 1) return;
    const nextStatus = STATUS_FLOW[idx + 1];

    try {
      const data = await apiRequest(`/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      setParcels((prev) => prev.map((p) => (p._id === parcel._id ? data.parcel : p)));
      setMessage(`Updated ${parcel.trackingId} to ${nextStatus}`);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const toggleHub = async (hubId) => {
    try {
      const data = await apiRequest(`/hubs/${hubId}`, {
        method: 'PATCH',
        token,
      });
      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
      setMessage(data.message);
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <main className="page-shell">
      <div className="page-header">
        <h1 className="page-title">Agent Dispatch Panel</h1>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>Parcel Status Updates</h2>
        {loading ? (
          <p>Loading…</p>
        ) : (
          <table className="agent-table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Destination</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {parcels.map((p) => {
                const idx = STATUS_FLOW.indexOf(p.status);
                const next = idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;
                const pill = STATUS_PILL_STYLES[p.status] || STATUS_PILL_STYLES.cancelled;
                return (
                  <tr key={p._id}>
                    <td>
                      <span className="tracking-code mono">{p.trackingId}</span>
                    </td>
                    <td>{p.destinationCity}</td>
                    <td>
                      <span
                        className="status-pill"
                        style={{
                          backgroundColor: pill.bg,
                          color: pill.text,
                          borderColor: pill.border,
                        }}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td>
                      {next ? (
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
                          onClick={() => advanceStatus(p)}
                        >
                          Move to {next}
                        </button>
                      ) : (
                        <span style={{ color: 'var(--ink-secondary)' }}>Done</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      <section className="card">
        <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>Hub Status</h2>
        <table className="agent-table">
          <thead>
            <tr>
              <th>Hub Name</th>
              <th>City</th>
              <th>Status</th>
              <th>Toggle</th>
            </tr>
          </thead>
          <tbody>
            {hubs.map((h) => (
              <tr key={h._id}>
                <td>{h.name}</td>
                <td>{h.city}</td>
                <td>
                  <span
                    className="status-pill"
                    style={
                      h.isOperational
                        ? { backgroundColor: '#DCFCE7', color: '#166534', borderColor: '#86EFAC' }
                        : { backgroundColor: '#FEE2E2', color: '#991B1B', borderColor: '#FCA5A5' }
                    }
                  >
                    {h.isOperational ? 'Operational' : 'Offline'}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    onClick={() => toggleHub(h._id)}
                  >
                    Toggle
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default AgentPanel;
