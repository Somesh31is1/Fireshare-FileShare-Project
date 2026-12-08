import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fireshareApi } from '../api/fireshareApi';
import {
  formatBytes,
  formatRelativeDate,
  getFileExtension,
} from '../utils/formatters';
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  SearchIcon,
} from './Icons';
import RippleButton from './RippleButton';

function FileArchiveList({
  files = [],
  isLoading = false,
  title = 'Your Data Archive',
  subtitle = 'Files uploaded while signed in are synced to your personal vault.',
  onNotify,
}) {
  const [query, setQuery] = useState('');
  const [copiedUuid, setCopiedUuid] = useState(null);

  const filteredFiles = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const sorted = [...files].sort((a, b) => {
      const aTime = new Date(a.createdAt || 0).getTime();
      const bTime = new Date(b.createdAt || 0).getTime();
      return bTime - aTime;
    });
    if (!normalized) return sorted;
    return sorted.filter(
      (item) =>
        item.originalName?.toLowerCase().includes(normalized) ||
        item.uuid?.toLowerCase().includes(normalized)
    );
  }, [files, query]);

  const handleCopyLink = async (uuid) => {
    const shareUrl = `${window.location.origin}/download/${uuid}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedUuid(uuid);
      if (onNotify) onNotify('Share link copied to clipboard');
      window.setTimeout(() => {
        setCopiedUuid((current) => (current === uuid ? null : current));
      }, 2000);
    } catch {
      if (onNotify) onNotify('Unable to copy automatically — please copy from link');
    }
  };

  return (
    <section className="section-block reveal-on-scroll" aria-label={title}>
      <div className="section-header">
        <div>
          <span className="section-eyebrow">Cloud Vault</span>
          <h2 className="section-title">{title}</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '6px' }}>{subtitle}</p>
        </div>

        {files.length > 0 && (
          <div className="archive-toolbar">
            <div className="search-input-wrap">
              <SearchIcon />
              <input
                type="search"
                className="input-control search-input"
                placeholder="Search by filename or ID..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Filter uploaded files"
              />
            </div>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
          <div className="spinner" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-muted)' }}>Syncing your cloud archive...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
            No files in your archive yet
          </p>
          <p style={{ color: 'var(--text-muted)', marginTop: '6px', fontSize: '0.92rem' }}>
            Upload a file above while signed in and it will appear here automatically.
          </p>
        </div>
      ) : filteredFiles.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '32px' }}>
          <p style={{ color: 'var(--text-muted)' }}>
            No files matched &ldquo;{query}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="history-list">
          {filteredFiles.map((fileRecord) => {
            const isCopied = copiedUuid === fileRecord.uuid;
            const ext = getFileExtension(fileRecord.originalName);

            return (
              <article key={fileRecord.uuid} className="history-row">
                <div className="history-file-info">
                  <div
                    className="history-file-badge"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                    }}
                  >
                    {ext}
                  </div>
                  <div className="history-meta">
                    <div className="history-name" title={fileRecord.originalName}>
                      {fileRecord.originalName}
                    </div>
                    <div className="history-sub">
                      <span>{formatBytes(fileRecord.size)}</span>
                      <span aria-hidden="true">•</span>
                      <span>{formatRelativeDate(fileRecord.createdAt)}</span>
                      <span aria-hidden="true">•</span>
                      <span>{fileRecord.uuid.slice(0, 8)}...</span>
                    </div>
                  </div>
                </div>

                <div className="history-actions">
                  <RippleButton
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopyLink(fileRecord.uuid)}
                    aria-label={`Copy share link for ${fileRecord.originalName}`}
                  >
                    {isCopied ? <CheckIcon /> : <CopyIcon />}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </RippleButton>

                  <Link
                    to={`/download/${fileRecord.uuid}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <RippleButton variant="ghost" size="sm">
                      <ExternalLinkIcon />
                      <span>Open</span>
                    </RippleButton>
                  </Link>

                  <a
                    href={fireshareApi.getDirectDownloadUrl(fileRecord.uuid)}
                    style={{ textDecoration: 'none' }}
                  >
                    <RippleButton variant="ember" size="sm">
                      <DownloadIcon size={16} />
                      <span>Download</span>
                    </RippleButton>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default FileArchiveList;
