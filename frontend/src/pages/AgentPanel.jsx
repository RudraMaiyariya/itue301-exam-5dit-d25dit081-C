import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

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
        <div>
          <h1 className="page-title">Agent Dispatch Panel</h1>
          <p className="page-subtitle">
            Lazy-loaded agent workspace for parcel status updates and regional hub toggles.
          </p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', color: 'var(--brand-deep)' }}>
          Status Update Queue (Placeholder &amp; Live Controls)
        </h2>
        {loading ? (
          <p>Loading dispatch queue…</p>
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
                return (
                  <tr key={p._id}>
                    <td className="mono">{p.trackingId}</td>
                    <td>{p.destinationCity}</td>
                    <td>{p.status}</td>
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
                        <span style={{ color: 'var(--ink-secondary)' }}>Final state</span>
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
        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', color: 'var(--brand-deep)' }}>
          Hub Operational Status (Cache Invalidation)
        </h2>
        <table className="agent-table">
          <thead>
            <tr>
              <th>Hub Name</th>
              <th>City</th>
              <th>Operational</th>
              <th>Toggle</th>
            </tr>
          </thead>
          <tbody>
            {hubs.map((h) => (
              <tr key={h._id}>
                <td>{h.name}</td>
                <td>{h.city}</td>
                <td>{h.isOperational ? 'Yes' : 'No'}</td>
                <td>
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    onClick={() => toggleHub(h._id)}
                  >
                    Toggle Status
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
