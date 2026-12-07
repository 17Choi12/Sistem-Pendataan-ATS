import { useMemo } from 'react';
import { AtsRecord } from '../types/ats';

interface AnalyticsViewProps {
  records: AtsRecord[];
  onAddNew: () => void;
}

export function AnalyticsView({ records, onAddNew }: AnalyticsViewProps) {
  const analytics = useMemo(() => {
    const total = records.length;
    const ats = records.filter((r) => r.statusAts === 'ATS').length;
    const tidakAts = total - ats;
    const aktif = records.filter((r) => r.statusAktifBersekolah === 'Aktif').length;
    const tidakAktif = total - aktif;
    const mau = records.filter((r) => r.mauBersekolah).length;
    const tidakMau = records.filter((r) => r.tidakMauBersekolah).length;

    const reasonCounts = new Map<string, number>();
    const targetCounts = new Map<string, number>();

    records.forEach((rec) => {
      const reason = rec.alasanSiswa.trim() || 'Tidak diisi';
      reasonCounts.set(reason, (reasonCounts.get(reason) ?? 0) + 1);

      const target = rec.sekolahTujuan.trim();
      if (target && target !== '-') {
        targetCounts.set(target, (targetCounts.get(target) ?? 0) + 1);
      }
    });

    const topReasons = Array.from(reasonCounts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const topTargets = Array.from(targetCounts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    return {
      total,
      ats,
      tidakAts,
      aktif,
      tidakAktif,
      mau,
      tidakMau,
      topReasons,
      topTargets,
    };
  }, [records]);

  if (records.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Belum ada data untuk dianalisis
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
          Tambahkan data siswa terlebih dahulu untuk melihat distribusi status bersekolah,
          alasan siswa, dan pemetaan sekolah tujuan.
        </p>
        <button
          type="button"
          onClick={onAddNew}
          className="mt-5 cursor-pointer rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
        >
          Tambah Data Siswa
        </button>
      </section>
    );
  }

  const pct = (n: number) =>
    analytics.total === 0 ? 0 : Math.round((n / analytics.total) * 100);

  return (
    <section aria-label="Ringkasan analisis pendataan ATS" className="space-y-6">
      {/* Proportional Status ATS, Status Aktif & Kesediaan Comparison */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Status ATS
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Klasifikasi siswa yang masih berstatus Anak Tidak Sekolah (ATS) dan Tidak ATS.
          </p>

          <div className="mt-5 h-3.5 w-full overflow-hidden rounded-full bg-slate-100 flex">
            <div
              style={{ width: `${pct(analytics.ats)}%` }}
              className="bg-rose-600 transition-all duration-300"
              title={`ATS: ${analytics.ats}`}
            />
            <div
              style={{ width: `${pct(analytics.tidakAts)}%` }}
              className="bg-emerald-600 transition-all duration-300"
              title={`Tidak ATS: ${analytics.tidakAts}`}
            />
          </div>

          <div className="mt-5 divide-y divide-slate-100 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <span className="font-medium text-rose-700">ATS</span>
              <span className="font-mono text-slate-900 tabular-nums">
                {analytics.ats} siswa ({pct(analytics.ats)}%)
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="font-medium text-emerald-700">Tidak ATS</span>
              <span className="font-mono text-slate-900 tabular-nums">
                {analytics.tidakAts} siswa ({pct(analytics.tidakAts)}%)
              </span>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Status Aktif Bersekolah
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Perbandingan siswa yang sudah kembali aktif bersekolah dan yang masih tidak aktif.
          </p>

          <div className="mt-5 h-3.5 w-full overflow-hidden rounded-full bg-slate-100 flex">
            <div
              style={{ width: `${pct(analytics.aktif)}%` }}
              className="bg-emerald-600 transition-all duration-300"
              title={`Aktif: ${analytics.aktif}`}
            />
            <div
              style={{ width: `${pct(analytics.tidakAktif)}%` }}
              className="bg-rose-600 transition-all duration-300"
              title={`Tidak Aktif: ${analytics.tidakAktif}`}
            />
          </div>

          <div className="mt-5 divide-y divide-slate-100 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <span className="font-medium text-emerald-700">Aktif Bersekolah</span>
              <span className="font-mono text-slate-900 tabular-nums">
                {analytics.aktif} siswa ({pct(analytics.aktif)}%)
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="font-medium text-rose-700">Tidak Aktif Bersekolah</span>
              <span className="font-mono text-slate-900 tabular-nums">
                {analytics.tidakAktif} siswa ({pct(analytics.tidakAktif)}%)
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Kesediaan Melanjutkan Sekolah
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Proporsi siswa yang mau bersekolah kembali dibandingkan dengan yang belum bersedia.
          </p>

          <div className="mt-5 h-3.5 w-full overflow-hidden rounded-full bg-slate-100 flex">
            <div
              style={{ width: `${pct(analytics.mau)}%` }}
              className="bg-blue-700 transition-all duration-300"
              title={`Mau Bersekolah: ${analytics.mau}`}
            />
            <div
              style={{ width: `${pct(analytics.tidakMau)}%` }}
              className="bg-amber-600 transition-all duration-300"
              title={`Tidak Mau Bersekolah: ${analytics.tidakMau}`}
            />
          </div>

          <div className="mt-5 divide-y divide-slate-100 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <span className="font-medium text-blue-700">Mau Bersekolah</span>
              <span className="font-mono text-slate-900 tabular-nums">
                {analytics.mau} siswa ({pct(analytics.mau)}%)
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="font-medium text-amber-700">Tidak Mau Bersekolah</span>
              <span className="font-mono text-slate-900 tabular-nums">
                {analytics.tidakMau} siswa ({pct(analytics.tidakMau)}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Reasons & Target Schools */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Alasan Siswa Terdata
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Rekapitulasi alasan utama anak tidak bersekolah dari data yang tercatat.
          </p>
          <ul className="mt-4 divide-y divide-slate-100 text-sm">
            {analytics.topReasons.map((item) => (
              <li
                key={item.label}
                className="flex items-start justify-between gap-4 py-3"
              >
                <span className="text-slate-700 leading-snug">{item.label}</span>
                <span className="font-mono shrink-0 text-xs font-semibold text-slate-900 tabular-nums">
                  {item.count} siswa
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Sekolah Tujuan Terbanyak
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Satuan pendidikan formal maupun nonformal (PKBM) yang dituju siswa.
          </p>
          {analytics.topTargets.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              Belum ada sekolah tujuan yang diisi.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 text-sm">
              {analytics.topTargets.map((item) => (
                <li
                  key={item.label}
                  className="flex items-start justify-between gap-4 py-3"
                >
                  <span className="text-slate-700 leading-snug">{item.label}</span>
                  <span className="font-mono shrink-0 text-xs font-semibold text-blue-700 tabular-nums">
                    {item.count} siswa
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
