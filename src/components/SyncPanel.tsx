'use client';

import { useState } from 'react';
import { RefreshCw, CheckCircle, XCircle, Database } from 'lucide-react';

type SyncStatus = 'idle' | 'loading' | 'success' | 'error';

export default function SyncPanel() {
  const [status, setStatus] = useState<SyncStatus>('idle');
  const [message, setMessage] = useState('');

  const handleSync = async () => {
    setStatus('loading');
    setMessage('');

    try {
      const res = await fetch('/api/sync', { method: 'POST' });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error ?? 'Sinkronisasi gagal.');
      }

      setStatus('success');
      setMessage(`Berhasil sinkronisasi ${json.data.synced} produk ke Elasticsearch.`);
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Terjadi kesalahan.');
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2 text-xs text-google-text-secondary">
        <Database size={12} />
        <span>MySQL → Elasticsearch</span>
      </div>

      <button
        onClick={handleSync}
        disabled={status === 'loading'}
        className="
          inline-flex items-center gap-2 px-4 py-2 rounded
          bg-white border border-google-border text-sm text-google-text
          hover:bg-google-bg-hover hover:shadow-sm
          disabled:opacity-60 disabled:cursor-not-allowed
          transition-all
        "
      >
        <RefreshCw
          size={14}
          className={status === 'loading' ? 'animate-spin text-google-blue' : 'text-google-text-secondary'}
        />
        {status === 'loading' ? 'Menyinkronkan...' : 'Sync ke Elasticsearch'}
      </button>

      {status === 'success' && (
        <p className="flex items-center gap-1.5 text-xs text-[#34a853]">
          <CheckCircle size={12} />
          {message}
        </p>
      )}
      {status === 'error' && (
        <p className="flex items-center gap-1.5 text-xs text-[#ea4335]">
          <XCircle size={12} />
          {message}
        </p>
      )}
    </div>
  );
}
