interface SummaryStripProps {
  total: number;
  ats: number;
  tidakAts: number;
  aktif: number;
  tidakAktif: number;
  mauBersekolah: number;
  tidakMauBersekolah: number;
}

function formatPercent(part: number, total: number): string {
  if (total === 0) return '0%';
  return `${Math.round((part / total) * 100)}%`;
}

export function SummaryStrip({
  total,
  ats,
  tidakAts,
  aktif,
  tidakAktif,
  mauBersekolah,
  tidakMauBersekolah,
}: SummaryStripProps) {
  return (
    <section
      aria-label="Ringkasan statistik ATS"
      className="no-print rounded-xl border border-slate-200 bg-white"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="px-5 py-4">
          <p className="text-xs font-medium text-slate-500">Total Terdata</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {total}
            </span>
            <span className="text-xs text-slate-500">siswa</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            ATS {ats} · Tidak ATS {tidakAts}
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-xs font-medium text-slate-500">Status Aktif Bersekolah</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-emerald-700 tabular-nums">
              {aktif}
            </span>
            <span className="text-xs font-medium text-emerald-700 tabular-nums">
              ({formatPercent(aktif, total)})
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Sudah kembali bersekolah
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-xs font-medium text-slate-500">Mau Bersekolah</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-blue-700 tabular-nums">
              {mauBersekolah}
            </span>
            <span className="text-xs font-medium text-blue-700 tabular-nums">
              ({formatPercent(mauBersekolah, total)})
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Siap diarahkan ke sekolah tujuan
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-xs font-medium text-slate-500">Tidak Mau Bersekolah</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-amber-700 tabular-nums">
              {tidakMauBersekolah}
            </span>
            <span className="text-xs font-medium text-amber-700 tabular-nums">
              ({formatPercent(tidakMauBersekolah, total)})
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Perlu pendampingan lanjutan
          </p>
        </div>
      </div>
    </section>
  );
}
