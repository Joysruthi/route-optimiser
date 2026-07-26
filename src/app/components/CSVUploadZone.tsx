'use client';
import React, { useRef, useState } from 'react';
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import { parseCSV } from '@/lib/optimizer';
import type { DeliveryStop } from '@/lib/optimizer';

interface CSVUploadZoneProps {
  onStopsLoaded: (stops: DeliveryStop[]) => void;
  onClear: () => void;
  hasData: boolean;
  stopCount: number;
}

export default function CSVUploadZone({
  onStopsLoaded,
  onClear,
  hasData,
  stopCount,
}: CSVUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  function processFile(file: File) {
    if (!file.name.endsWith('.csv')) {
      setError('Only CSV files are accepted. Ensure your file ends in .csv');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const stops = parseCSV(text);
        setFileName(file.name);
        setError(null);
        onStopsLoaded(stops);
      } catch (err) {
        setError((err as Error).message);
        setFileName(null);
      }
    };
    reader.readAsText(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }

  if (hasData) {
    return (
      <div className="rounded-lg border border-positive/30 bg-positive/5 p-4 flex items-center gap-3">
        <CheckCircle size={20} className="text-positive flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground">{fileName ?? 'Data loaded'}</p>
          <p className="text-xs text-muted-foreground">{stopCount} delivery stops parsed successfully</p>
        </div>
        <button
          onClick={() => { onClear(); setFileName(null); setError(null); }}
          className="flex-shrink-0 p-1.5 rounded-md text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors"
          aria-label="Remove uploaded file"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        className={`upload-zone rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer text-center ${dragOver ? 'drag-over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="Upload CSV file"
        onKeyDown={(e) => { if (e.key === 'Enter') inputRef.current?.click(); }}
      >
        <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3">
          <Upload size={22} />
        </div>
        <p className="text-sm font-semibold text-foreground mb-1">
          Drop your delivery CSV here
        </p>
        <p className="text-xs text-muted-foreground">
          or click to browse — accepts .csv files only
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={handleFileChange}
          aria-label="CSV file input"
        />
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-md bg-danger/10 border border-danger/20 px-3 py-2.5">
          <AlertCircle size={15} className="text-danger flex-shrink-0 mt-0.5" />
          <p className="text-xs text-danger">{error}</p>
        </div>
      )}

      <div className="rounded-md bg-muted/60 border border-border p-3">
        <div className="flex items-center gap-2 mb-2">
          <FileText size={13} className="text-muted-foreground" />
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Required CSV columns
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['stop_id', 'latitude', 'longitude', 'demand'].map((col) => (
            <code
              key={`col-${col}`}
              className="text-[11px] font-mono bg-secondary/60 text-secondary-foreground px-2 py-0.5 rounded"
            >
              {col}
            </code>
          ))}
        </div>
      </div>
    </div>
  );
}