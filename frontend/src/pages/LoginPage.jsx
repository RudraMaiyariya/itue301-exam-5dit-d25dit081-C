import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const LoginPage = () => {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: { name, email, password, phone },
        });
        setNotice('Account registered! Sign in with your email and password.');
        setMode('login');
        setPassword('');
      } else {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        login(data.customer, data.token);
        navigate(data.customer?.role === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="auth-grid">
        <section className="dispatch-hero">
          <div>
            <p className="mono" style={{ fontSize: '0.8rem', opacity: 0.85, marginBottom: '0.5rem' }}>
              REGIONAL COURIER PORTAL · GUJARAT HUBS
            </p>
            <h1>Book, Track &amp; Dispatch Parcels Without Spreadsheets.</h1>
            <p>
              SwiftParcel connects regional hubs with real-time booking charges, live shipment
              statuses, and role-based dispatch controls.
            </p>

            <div className="tariff-box">
              <h3>Standard &amp; Express Tariff Rule</h3>
              <p className="mono" style={{ fontSize: '0.9rem', color: '#ffffff' }}>
                Charge = ₹50 base + ₹20 × weight (kg)
              </p>
              <p style={{ fontSize: '0.85rem', marginTop: '0.3rem' }}>
                Express delivery applies a 1.5× priority multiplier, rounded to the nearest rupee.
              </p>
            </div>
          </div>

          <div className="demo-accounts mono">
            <div>Customer: aarav@swiftparcel.in / Customer@123</div>
            <div>Agent: agent@swiftparcel.in / Agent@123</div>
          </div>
        </section>

        <section className="card">
          <div className="tab-row">
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
                setNotice('');
              }}
            >
              Create Account
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {notice && <div className="alert alert-success">{notice}</div>}

          <form onSubmit={handleSubmit} className="form-stack">
            {mode === 'register' && (
              <>
                <div className="field">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Riya Shah"
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                  />
                </div>
              </>
            )}

            <div className="field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
                minLength={6}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? 'Please wait…'
                : mode === 'register'
                ? 'Register Customer'
                : 'Sign In to SwiftParcel'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
};

export default LoginPage;
