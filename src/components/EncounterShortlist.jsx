import { useState } from 'react';

export default function EncounterShortlist({ items, onRemove, onClear }) {
  const [copiedAll, setCopiedAll] = useState(false);

  if (items.length === 0) return null;

  const getCodeSet = (item) => item.codeSet || 'ICD-10-CM';

  const handleCopyAll = async () => {
    const text = items
      .map((i) => `[${getCodeSet(i)}] ${i.code} — ${i.description}`)
      .join('\n');
    await navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1800);
  };

  const handleExportCsv = () => {
    const escape = (val) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = [
      ['Code Set', 'Code', 'Description'].join(','),
      ...items.map((i) =>
        [escape(getCodeSet(i)), escape(i.code), escape(i.description)].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'encounter-shortlist.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <aside className="shortlist-panel" aria-label="Encounter shortlist">
      <div className="shortlist-header">
        <h2>Encounter Shortlist ({items.length})</h2>
        <div className="shortlist-actions">
          <button type="button" onClick={handleCopyAll}>
            {copiedAll ? 'Copied!' : 'Copy All'}
          </button>
          <button type="button" onClick={handleExportCsv}>
            Export CSV
          </button>
          <button type="button" className="danger-btn" onClick={onClear}>
            Clear
          </button>
        </div>
      </div>

      <ul className="shortlist-items">
        {items.map((item) => {
          const codeSet = getCodeSet(item);
          return (
            <li key={`${codeSet}-${item.code}`} className="shortlist-item">
              <span className="shortlist-item-text">
                <span className={`code-set-badge ${codeSet.toLowerCase().replace(/[^a-z0-9]/g, '')}`}>
                  {codeSet}
                </span>{' '}
                <strong>{item.code}</strong> — {item.description}
              </span>
              <button
                type="button"
                onClick={() => onRemove(item.code)}
                aria-label={`Remove ${item.code}`}
              >
                ×
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
