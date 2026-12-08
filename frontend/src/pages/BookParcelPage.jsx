import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const BookParcelPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  // Derived during render from weightKg and serviceType (not stored in separate state)
  const parsedWeight = parseFloat(weightKg);
  const estimatedCharge =
    !Number.isNaN(parsedWeight) && parsedWeight > 0
      ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  useEffect(() => {
    let active = true;
    const loadHubs = async () => {
      try {
        const data = await apiRequest('/hubs');
        if (!active) return;
        const hubList = data.hubs || [];
        setHubs(hubList);
        const firstOperational = hubList.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch (err) {
        if (active) setError('Could not load origin hubs.');
      } finally {
        if (active) setHubsLoading(false);
      }
    };
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const data = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        },
      });
      setBookedParcel(data.parcel);
      setDestinationCity('');
      setWeightKg('1');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Booking failed. Please verify all inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Select an operational dispatch hub and enter shipment weight for instant tariff calculation.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-primary">
          View My Parcels
        </Link>
      </div>

      <section className="card" style={{ maxWidth: '640px' }}>
        {error && <div className="alert alert-error">{error}</div>}

        {bookedParcel && (
          <div className="alert alert-success">
            <strong>Parcel Booked!</strong> Tracking ID:{' '}
            <span className="mono">{bookedParcel.trackingId}</span> · Final Charge: ₹
            {bookedParcel.charge}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="field">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
              required
            >
              {hubsLoading && <option value="">Loading hubs…</option>}
              {!hubsLoading && hubs.length === 0 && <option value="">No hubs available</option>}
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} ({hub.city} - {hub.pincode})
                  {!hub.isOperational ? ' [Non-Operational]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Vadodara, Surat, Rajkot"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="weightKg">Parcel Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Service Type</label>
            <div className="radio-group">
              <label className={`radio-tile ${serviceType === 'standard' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="serviceType"
                  value="standard"
                  checked={serviceType === 'standard'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                <span>Standard (1×)</span>
              </label>
              <label className={`radio-tile ${serviceType === 'express' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="serviceType"
                  value="express"
                  checked={serviceType === 'express'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                <span>Express (1.5×)</span>
              </label>
            </div>
          </div>

          <div className="estimate-banner">
            <span>Estimated charge:</span>
            <span className="estimate-amount">₹{estimatedCharge}</span>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting || hubsLoading}>
            {submitting ? 'Booking Parcel…' : 'Confirm & Book Parcel'}
          </button>
        </form>
      </section>
    </main>
  );
};

export default BookParcelPage;
