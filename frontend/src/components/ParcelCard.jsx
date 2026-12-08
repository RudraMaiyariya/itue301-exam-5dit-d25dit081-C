const STATUS_COLOR_MAP = {
  booked: { bg: '#DBEAFE', text: '#1E40AF', border: '#93C5FD' },
  'in-transit': { bg: '#FFEDD5', text: '#9A3412', border: '#FDBA74' },
  'out-for-delivery': { bg: '#F3E8FF', text: '#6B21A8', border: '#D8B4FE' },
  delivered: { bg: '#DCFCE7', text: '#166534', border: '#86EFAC' },
  cancelled: { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' },
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const pillStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <span className="tracking-code mono">{trackingId}</span>
        <div className="tag-row">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span
            className="status-pill"
            style={{
              backgroundColor: pillStyle.bg,
              color: pillStyle.text,
              borderColor: pillStyle.border,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div>
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div>
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div>
          <span className="detail-label">Service</span>
          <span className="detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>
        <div>
          <span className="detail-label">Charge</span>
          <span className="detail-value">₹{charge}</span>
        </div>
      </div>

      <div className="parcel-card-footer">
        <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
          Waybill #{trackingId.slice(-4)}
        </span>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
};

export default ParcelCard;
