import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { fireshareApi } from '../api/fireshareApi';
import { extractApiError, formatBytes, getFileExtension } from '../utils/formatters';
import { useScrollReveal } from '../hooks/useScrollReveal';
import {
  AlertIcon,
  BoltIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  ExternalLinkIcon,
  FileDocIcon,
  QrIcon,
  ShieldIcon,
  UploadCloudIcon,
} from '../components/Icons';
import RippleButton from '../components/RippleButton';
import FileArchiveList from '../components/FileArchiveList';

function Home({ session, onNotify }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedUuid, setUploadedUuid] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [copied, setCopied] = useState(false);

  const [historyState, setHistoryState] = useState({ token: null, files: [] });

  const fileInputRef = useRef(null);
  const token = session?.token;

  const fileHistory = token && historyState.token === token ? historyState.files : [];
  const historyLoading = Boolean(token) && historyState.token !== token;

  useScrollReveal(`${Boolean(token)}-${fileHistory.length}-${Boolean(uploadedUuid)}`);

  const refreshHistory = useCallback(async () => {
    if (!token) return;
    try {
      const response = await fireshareApi.getHistory();
      setHistoryState({
        token,
        files: Array.isArray(response.data) ? response.data : [],
      });
    } catch {
      setHistoryState({ token, files: [] });
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    fireshareApi
      .getHistory()
      .then((response) => {
        if (active) {
          setHistoryState({
            token,
            files: Array.isArray(response.data) ? response.data : [],
          });
        }
      })
      .catch(() => {
        if (active) setHistoryState({ token, files: [] });
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleSelectFile = (file) => {
    if (!file) return;
    setSelectedFile(file);
    setUploadError('');
  };

  const handleFileInputChange = (event) => {
    const file = event.target.files?.[0];
    if (file) handleSelectFile(file);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) handleSelectFile(file);
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setUploadError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError('Please select or drop a file before uploading.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadError('');
    setCopied(false);

    try {
      const response = await fireshareApi.uploadFile(selectedFile, (pct) => {
        setUploadProgress(pct);
      });
      const uuid = response.data?.fileDetails?.uuid;
      if (!uuid) {
        throw new Error('Server did not return a file identifier.');
      }
      setUploadedUuid(uuid);
      setUploadProgress(100);
      if (onNotify) onNotify('Payload uploaded and link generated');
      if (token) refreshHistory();
    } catch (err) {
      setUploadError(
        extractApiError(err, 'Upload failed. Please check your connection and try again.')
      );
    } finally {
      setIsUploading(false);
    }
  };

  const downloadLink = uploadedUuid
    ? `${window.location.origin}/download/${uploadedUuid}`
    : '';

  const handleCopyShareLink = async () => {
    if (!downloadLink) return;
    try {
      await navigator.clipboard.writeText(downloadLink);
      setCopied(true);
      if (onNotify) onNotify('Download link copied to clipboard');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      if (onNotify) onNotify('Could not access clipboard automatically');
    }
  };

  const shareText = 'Download my shared file via FireShare: ';
  const encodedTextAndLink = encodeURIComponent(shareText + downloadLink);
  const encodedLinkOnly = encodeURIComponent(downloadLink);

  return (
    <div className="page-transition">
      {/* HERO & UPLOAD STUDIO */}
      <section className="hero-grid" aria-label="File transfer workspace">
        <div>
          <div className="hero-badge open-anim open-delay-1">
            <span className="hero-badge-dot" aria-hidden="true" />
            <span>MongoDB GridFS Chunk Streaming</span>
          </div>

          <h1 className="hero-title open-anim open-delay-2">
            Drop a file. <br />
            <span className="gradient-text">Ignite instant sharing.</span>
          </h1>

          <p className="hero-subtitle open-anim open-delay-3">
            Stream files straight into distributed cloud chunks and generate a
            clean share URL and QR code in seconds. Sign in anytime to keep a
            searchable archive of every transfer.
          </p>

          <div className="hero-metrics open-anim open-delay-4">
            <div className="metric-item">
              <span className="metric-value">Zero Friction</span>
              <span className="metric-label">Guest or signed-in transfers</span>
            </div>
            <div className="metric-item">
              <span className="metric-value">Instant QR</span>
              <span className="metric-label">Cross-device scan &amp; save</span>
            </div>
            <div className="metric-item">
              <span className="metric-value">Direct Stream</span>
              <span className="metric-label">UUID-scoped download links</span>
            </div>
          </div>
        </div>

        {/* Interactive Upload Card */}
        <div className="glass-card glass-card--glow open-anim open-delay-3">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '18px',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.35rem' }}>Payload Transfer</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                {token ? 'Synced to your account archive' : 'Guest transfer mode'}
              </p>
            </div>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.74rem',
                padding: '5px 10px',
                borderRadius: '999px',
                background: 'var(--surface-subtle)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              GridFS
            </span>
          </div>

          {uploadError && (
            <div className="alert-banner alert-banner--error" role="alert">
              <AlertIcon />
              <span>{uploadError}</span>
            </div>
          )}

          <div
            className={`dropzone ${isDragging ? 'is-dragging' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="dropzone-input"
              onChange={handleFileInputChange}
              aria-label="Choose a file to upload"
              disabled={isUploading}
            />
            <div className="dropzone-icon-wrap">
              <UploadCloudIcon size={28} />
            </div>
            <p style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '4px' }}>
              {isDragging ? 'Release to stage file' : 'Drag & drop your file here'}
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              or click anywhere in this zone to browse
            </p>
          </div>

          {selectedFile && (
            <div className="selected-file-chip">
              <div className="file-chip-meta">
                <div
                  className="history-file-badge"
                  style={{
                    width: '36px',
                    height: '36px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    fontWeight: 600,
                  }}
                >
                  {getFileExtension(selectedFile.name)}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="file-chip-name" title={selectedFile.name}>
                    {selectedFile.name}
                  </div>
                  <div className="file-chip-size">{formatBytes(selectedFile.size)}</div>
                </div>
              </div>
              {!isUploading && (
                <button
                  type="button"
                  className="input-toggle-btn"
                  style={{ position: 'static', transform: 'none' }}
                  onClick={clearSelectedFile}
                  aria-label="Remove selected file"
                >
                  <CloseIcon />
                </button>
              )}
            </div>
          )}

          {isUploading && (
            <div className="progress-wrap" aria-live="polite">
              <div className="progress-header">
                <span>Uploading chunks...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <div style={{ marginTop: '18px' }}>
            <RippleButton
              variant="ember"
              fullWidth
              onClick={handleUpload}
              disabled={isUploading || !selectedFile}
            >
              {isUploading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  <span>Streaming Payload ({uploadProgress}%)</span>
                </>
              ) : (
                <>
                  <UploadCloudIcon size={19} />
                  <span>Generate Share Link</span>
                </>
              )}
            </RippleButton>
          </div>

          {downloadLink && (
            <div className="share-ready-card" aria-live="polite">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <h3 style={{ color: 'var(--success)', fontSize: '1.05rem' }}>
                  Transmission Link Ready
                </h3>
                <Link
                  to={`/download/${uploadedUuid}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span>Preview</span>
                  <ExternalLinkIcon size={14} />
                </Link>
              </div>

              <div className="link-box">
                <span className="link-box-url" title={downloadLink}>
                  {downloadLink}
                </span>
                <RippleButton
                  variant={copied ? 'success' : 'ghost'}
                  size="sm"
                  onClick={handleCopyShareLink}
                >
                  {copied ? <CheckIcon /> : <CopyIcon />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </RippleButton>
              </div>

              <div className="share-deck">
                <div className="qr-frame" aria-label="QR code for download link">
                  <QRCodeSVG value={downloadLink} size={104} />
                </div>

                <div className="social-grid">
                  <a
                    href={`https://api.whatsapp.com/send?text=${encodedTextAndLink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <RippleButton variant="ghost" size="sm" fullWidth>
                      Share on WhatsApp
                    </RippleButton>
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodedLinkOnly}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <RippleButton variant="ghost" size="sm" fullWidth>
                      Share on Facebook
                    </RippleButton>
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodedTextAndLink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <RippleButton variant="ghost" size="sm" fullWidth>
                      Share on X
                    </RippleButton>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SCROLL-REVEALED ARCHITECTURE BENTO */}
      <section className="section-block reveal-on-scroll" aria-label="Capabilities">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Built for Speed</span>
            <h2 className="section-title">How FireShare moves your files</h2>
          </div>
        </div>

        <div className="bento-grid">
          <div className="bento-card">
            <div className="bento-icon">
              <BoltIcon />
            </div>
            <h3>Direct GridFS Streaming</h3>
            <p>
              Uploads are chunked directly into MongoDB Atlas GridFS buckets with
              randomized hex keys, avoiding local disk bottlenecks.
            </p>
          </div>

          <div className="bento-card">
            <div className="bento-icon bento-icon--violet">
              <QrIcon />
            </div>
            <h3>Instant QR &amp; Deep Links</h3>
            <p>
              Every file gets a clean UUIDv4 share route and scannable QR code so
              anyone can inspect size and metadata before downloading.
            </p>
          </div>

          <div className="bento-card">
            <div className="bento-icon bento-icon--cyan">
              <ShieldIcon />
            </div>
            <h3>JWT-Protected Archive</h3>
            <p>
              Upload anonymously as a guest, or sign in with JWT authentication to
              sync and search every shared file in your personal vault.
            </p>
          </div>
        </div>
      </section>

      {/* AUTHENTICATED USER HISTORY OR GUEST CALLOUT */}
      {token ? (
        <FileArchiveList
          files={fileHistory}
          isLoading={historyLoading}
          onNotify={onNotify}
        />
      ) : (
        <section className="section-block reveal-on-scroll">
          <div
            className="glass-card"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div className="bento-icon bento-icon--violet" style={{ marginBottom: 0 }}>
                <FileDocIcon />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem' }}>Want a persistent file archive?</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.93rem', marginTop: '4px' }}>
                  Create a free FireShare account to track every link you generate across devices.
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link to="/login">
                <RippleButton variant="ghost">Sign In</RippleButton>
              </Link>
              <Link to="/signup">
                <RippleButton variant="ember">Create Account</RippleButton>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default Home;
