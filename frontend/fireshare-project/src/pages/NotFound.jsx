import { Link } from 'react-router-dom';
import RippleButton from '../components/RippleButton';

function NotFound() {
  return (
    <div className="narrow-stage page-transition">
      <div className="glass-card" style={{ textAlign: 'center' }}>
        <span className="section-eyebrow">Error 404</span>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '10px' }}>Route Not Found</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
          The page you are looking for does not exist or may have moved.
        </p>
        <Link to="/">
          <RippleButton variant="ember">Return to FireShare</RippleButton>
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
