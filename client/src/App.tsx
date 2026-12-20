import { useEffect, useState } from 'react';
import ReportTable, { type ReportRow } from './components/ReportTable';

interface ReportResponse {
  weeks: string[];
  weekLabels: Record<string, string>;
  data: ReportRow[];
  total: string;
}

async function fetchReport(weekStart?: string, signal?: AbortSignal): Promise<ReportResponse> {
  const query = weekStart ? `?weekStart=${encodeURIComponent(weekStart)}` : '';
  const response = await fetch(`/api/reports${query}`, { signal });
  if (!response.ok) {
    const body = (await response.json()) as { error?: string };
    throw new Error(body.error ?? `Permintaan gagal (${response.status})`);
  }
  return (await response.json()) as ReportResponse;
}

export default function App() {
  const [selectedWeek, setSelectedWeek] = useState('');
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetchReport(undefined, controller.signal)
      .then((result) => {
        setReport(result);
        if (result.weeks.length > 0) {
          setSelectedWeek((current) => current || result.weeks[result.weeks.length - 1]);
        }
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name !== 'AbortError') {
          setError(cause.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedWeek) {
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetchReport(selectedWeek, controller.signal)
      .then(setReport)
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name !== 'AbortError') {
          setError(cause.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [selectedWeek]);

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">PT Prima Copper Industri</p>
          <h1>Rekap Pemakaian Bahan</h1>
          <p className="subtitle">Pemakaian bahan per mesin dalam satuan ton.</p>
        </div>
        <label className="week-select">
          <span>Minggu laporan</span>
          <select
            value={selectedWeek}
            onChange={(event) => setSelectedWeek(event.target.value)}
            disabled={!report || report.weeks.length === 0}
          >
            {report?.weeks.map((week) => (
              <option key={week} value={week}>
                {report.weekLabels[week] ?? week}
              </option>
            ))}
            {report?.weeks.length === 0 && <option value="">Belum ada data</option>}
          </select>
        </label>
      </header>

      {error && <div className="message error" role="alert">{error}</div>}
      {loading && <div className="message" role="status">Memuat laporan...</div>}

      {!loading && !error && report && (
        <>
          <section className="summary-card" aria-label="Total pemakaian">
            <span className="summary-label">Total pemakaian minggu ini</span>
            <strong>{report.total} <span>ton</span></strong>
          </section>
          {report.data.length === 0 ? (
            <div className="message empty">Belum ada transaksi terhitung pada minggu ini.</div>
          ) : (
            <ReportTable rows={report.data} />
          )}
        </>
      )}
    </main>
  );
}
