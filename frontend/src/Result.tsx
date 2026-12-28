import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";
const FINISHED = ["evaluated", "failed", "eval_failed"];

type Row = { response_id: number; question: string; status: string; score: number | null; feedback: string | null };
type Detail = { overall_score: number | null; recommendation: string; responses: Row[] };

export default function Result({ sessionId }: { sessionId: number }) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let timer: number;
    let stopped = false;
    async function load() {
      try {
        const res = await fetch(`${API}/dashboard/sessions/${sessionId}`);
        if (res.ok) {
          const d: Detail = await res.json();
          if (stopped) return;
          setDetail(d);
          if (d.responses.length > 0 && d.responses.every((r) => FINISHED.includes(r.status))) {
            setReady(true);
            return;
          }
        }
      } catch {
      }
      if (!stopped) timer = window.setTimeout(load, 3000);
    }
    load();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [sessionId]);

  return (
    <div className="card">
      <h2>{ready ? "Your result" : "Evaluating your answers..."}</h2>
      {ready && detail && (
        <p>
          <strong>Overall score: {detail.overall_score ?? "Not available"}</strong> ({detail.recommendation})
        </p>
      )}
      {detail?.responses.map((r) => (
        <div key={r.response_id}>
          <h3>{r.question}</h3>
          <p>{r.score !== null ? `Score: ${r.score}` : `Status: ${r.status}`}</p>
          {r.feedback && <p>{r.feedback}</p>}
        </div>
      ))}
      {ready && <p><a href={`${API}/dashboard/sessions/${sessionId}/report`}>Download PDF report</a></p>}
      <p><a href="/admin">Open dashboard</a></p>
    </div>
  );
}
