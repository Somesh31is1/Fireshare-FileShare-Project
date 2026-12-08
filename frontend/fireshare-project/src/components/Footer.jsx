import { useEffect, useState } from 'react';
import { fireshareApi } from '../api/fireshareApi';

function Footer() {
  const [serverStatus, setServerStatus] = useState('checking');

  useEffect(() => {
    let active = true;
    fireshareApi
      .checkHealth()
      .then(() => {
        if (active) setServerStatus('online');
      })
      .catch(() => {
        if (active) setServerStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  const statusText =
    serverStatus === 'online'
      ? 'API Online'
      : serverStatus === 'offline'
        ? 'API Unreachable'
        : 'Checking API...';

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <span>FireShare — High-speed GridFS cloud file sharing</span>
        <span className="status-chip" title="Backend GET / health status">
          <span
            className={`status-dot ${
              serverStatus === 'online'
                ? 'is-online'
                : serverStatus === 'offline'
                  ? 'is-offline'
                  : ''
            }`}
            aria-hidden="true"
          />
          {statusText}
        </span>
      </div>
    </footer>
  );
}

export default Footer;
