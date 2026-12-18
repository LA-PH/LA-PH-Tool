"use client";

import { useEffect, useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";

interface Gym {
  id: number;
  name: string;
}

export default function ExportClient() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [gymId, setGymId] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    fetch("/api/gyms")
      .then((r) => r.json())
      .then(setGyms);
  }, []);

  function buildQuery() {
    const params = new URLSearchParams();
    if (gymId !== "all") params.set("gymId", gymId);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    return params.toString();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
          <FileSpreadsheet className="text-amber-400" size={22} />
          Export data
        </h1>
        <p className="mt-1 text-sm text-zinc-400">Download income/cost entries or staff activity logs as CSV (opens in Excel).</p>
      </div>

      <div className="card-surface space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Gym</label>
            <select value={gymId} onChange={(e) => setGymId(e.target.value)} className="field">
              <option value="all">Both gyms</option>
              {gyms.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">From</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="field" />
          </div>
          <div>
            <label className="label-text">To</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="field" />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <a href={`/api/export/transactions?${buildQuery()}`} className="btn-gold">
            <Download size={16} />
            Income &amp; costs (CSV)
          </a>
          <a
            href={`/api/export/activity-logs?${buildQuery()}`}
            className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/15 bg-white/5 px-5 py-2.5 font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-white/10"
          >
            <Download size={16} />
            Activity logs (CSV)
          </a>
        </div>
      </div>
    </div>
  );
}
