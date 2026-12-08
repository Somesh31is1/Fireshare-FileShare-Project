import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { fireshareApi } from '../api/fireshareApi';
import { extractApiError, formatBytes, getFileExtension } from '../utils/formatters';
import {
  AlertIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  QrIcon,
} from '../components/Icons';
import RippleButton from '../components/RippleButton';

function Download({ onNotify }) {
  const { uuid } = useParams();
  const [fetchState, setFetchState] = useState({
    uuid: null,
    fileData: null,
    error: '',
  });
  const [showQr, setShowQr] = useState(false);
  const [copied, setCopied] = useState(false);

  const isLoading = fetchState.uuid !== uuid;
  const fileData = fetchState.uuid === uuid ? fetchState.fileData : null;
  const error = fetchState.uuid === uuid ? fetchState.error : '';

  useEffect(() => {
    let active = true;

    fireshareApi
      .getFileDetails(uuid)
      .then((response) => {
        if (active) {
          setFetchState({ uuid, fileData: response.data, error: '' });
        }
      })
      .catch((err) => {
        if (active) {
          setFetchState({
            uuid,
            fileData: null,
            error: extractApiError(
              err,
              'This file link is invalid or no longer exists.'
            ),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [uuid]);

  const pageUrl = window.location.href;
  const directDownloadUrl = fireshareApi.getDirectDownloadUrl(uuid);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      if (onNotify) onNotify('Link copied to clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      if (onNotify) onNotify('Could not copy automatically');
    }
  };

  return (
    <div className="narrow-stage page-transition">
      <div className="glass-card glass-card--glow">
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '28px 0' }}>
            <div className="spinner" style={{ margin: '0 auto 14px', width: 28, height: 28 }} />
            <h2 style={{ fontSize: '1.25rem' }}>Locating Payload</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '6px' }}>
              Fetching file metadata from GridFS...
            </p>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <div
              className="bento-icon"
              style={{
                margin: '0 auto 16px',
                background: 'var(--danger-bg)',
                borderColor: 'var(--danger-border)',
                color: 'var(--danger)',
              }}
            >
              <AlertIcon size={22} />
            </div>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>File Unavailable</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>{error}</p>
            <Link to="/">
              <RippleButton variant="ember">Upload a New File</RippleButton>
            </Link>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                className="history-file-badge"
                style={{
                  width: '52px',
                  height: '52px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                }}
              >
                {getFileExtension(fileData.fileName)}
              </div>
              <div style={{ minWidth: 0 }}>
                <span className="section-eyebrow" style={{ marginBottom: '2px' }}>
                  Ready for Download
                </span>
                <h1
                  style={{
                    fontSize: '1.4rem',
                    wordBreak: 'break-word',
                  }}
                >
                  {fileData.fileName}
                </h1>
              </div>
            </div>

            <div className="download-spec-box">
              <div className="spec-row">
                <span className="spec-key">File Size</span>
                <span className="spec-val">{formatBytes(fileData.fileSize)}</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Transfer ID</span>
                <span className="spec-val spec-val--mono">{fileData.uuid}</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Storage Engine</span>
                <span className="spec-val">MongoDB GridFS Stream</span>
              </div>
            </div>

            <a href={directDownloadUrl} style={{ display: 'block', marginBottom: '12px' }}>
              <RippleButton variant="success" fullWidth>
                <DownloadIcon />
                <span>Download File</span>
              </RippleButton>
            </a>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <RippleButton variant="ghost" onClick={handleCopyUrl}>
                {copied ? <CheckIcon /> : <CopyIcon />}
                <span>{copied ? 'Copied' : 'Copy Link'}</span>
              </RippleButton>
              <RippleButton variant="ghost" onClick={() => setShowQr((prev) => !prev)}>
                <QrIcon size={17} />
                <span>{showQr ? 'Hide QR' : 'Show QR'}</span>
              </RippleButton>
            </div>

            {showQr && (
              <div
                style={{
                  marginTop: '18px',
                  display: 'flex',
                  justifyContent: 'center',
                  animation: 'pageEnter 0.3s var(--ease-spring) both',
                }}
              >
                <div className="qr-frame">
                  <QRCodeSVG value={pageUrl} size={140} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Download;
