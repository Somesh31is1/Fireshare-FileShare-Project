import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fireshareApi } from '../api/fireshareApi';
import { extractApiError } from '../utils/formatters';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { AlertIcon, FileDocIcon } from '../components/Icons';
import FileArchiveList from '../components/FileArchiveList';
import RippleButton from '../components/RippleButton';

function Archive({ session, onNotify }) {
  const [archiveState, setArchiveState] = useState({
    token: null,
    files: [],
    error: '',
  });
  const token = session?.token;

  const isLoading = Boolean(token) && archiveState.token !== token;
  const files = archiveState.token === token ? archiveState.files : [];
  const error = archiveState.token === token ? archiveState.error : '';

  useScrollReveal(`${Boolean(token)}-${files.length}`);

  useEffect(() => {
    if (!token) return;
    let active = true;

    fireshareApi
      .getHistory()
      .then((response) => {
        if (active) {
          setArchiveState({
            token,
            files: Array.isArray(response.data) ? response.data : [],
            error: '',
          });
        }
      })
      .catch((err) => {
        if (active) {
          setArchiveState({
            token,
            files: [],
            error: extractApiError(err, 'Failed to load your file archive.'),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  if (!token) {
    return (
      <div className="narrow-stage page-transition">
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <div className="bento-icon bento-icon--violet" style={{ margin: '0 auto 16px' }}>
            <FileDocIcon />
          </div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>
            Sign in to view your Archive
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            Your uploaded file history is securely tied to your FireShare account.
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <Link to="/login">
              <RippleButton variant="ember">Sign In</RippleButton>
            </Link>
            <Link to="/">
              <RippleButton variant="ghost">Back to Upload</RippleButton>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-transition">
      {error && (
        <div className="alert-banner alert-banner--error" role="alert">
          <AlertIcon />
          <span>{error}</span>
        </div>
      )}
      <FileArchiveList
        files={files}
        isLoading={isLoading}
        title="Complete Cloud Archive"
        subtitle="Search, copy share links, or re-download any file you uploaded while signed in."
        onNotify={onNotify}
      />
    </div>
  );
}

export default Archive;
