import { Fragment, useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { KecamatanGroupSummary } from '../hooks/useAtsRecords';

interface RegionalRecapViewProps {
  regionalSummary: KecamatanGroupSummary[];
  onFilterByRegion: (kecamatan: string, kelurahan?: string) => void;
}

export function RegionalRecapView({
  regionalSummary,
  onFilterByRegion,
}: RegionalRecapViewProps) {
  const [onlyPopulated, setOnlyPopulated] = useState(false);

  const visibleSummary = useMemo(() => {
    if (!onlyPopulated) return regionalSummary;
    return regionalSummary
      .map((group) => ({
        ...group,
        kelurahanList: group.kelurahanList.filter((k) => k.total > 0),
      }))
      .filter((group) => group.total > 0 || group.kelurahanList.length > 0);
  }, [regionalSummary, onlyPopulated]);

  const totalKelurahanCount = useMemo(
    () => regionalSummary.reduce((acc, g) => acc + g.kelurahanList.length, 0),
    [regionalSummary]
  );

  return (
    <section aria-label="Rekapitulasi wilayah kecamatan dan kelurahan" className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Rekapitulasi Per Kecamatan &amp; Kelurahan Kota Pasuruan
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Mencakup seluruh {regionalSummary.length} kecamatan dan {totalKelurahanCount} kelurahan.
              Klik nama wilayah untuk memfilter daftar siswa.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setOnlyPopulated(false)}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                !onlyPopulated
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua Wilayah ({totalKelurahanCount})
            </button>
            <button
              type="button"
              onClick={() => setOnlyPopulated(true)}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                onlyPopulated
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Berisi Data Saja
            </button>
          </div>
        </div>

        {visibleSummary.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Belum ada wilayah yang memiliki data siswa terdata.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">Kecamatan</th>
                  <th className="px-4 py-3">Kelurahan</th>
                  <th className="px-4 py-3 text-right">Total Siswa</th>
                  <th className="px-4 py-3 text-right">ATS</th>
                  <th className="px-4 py-3 text-right">Tidak ATS</th>
                  <th className="px-4 py-3 text-right">Aktif</th>
                  <th className="px-4 py-3 text-right">Tidak Aktif</th>
                  <th className="px-4 py-3 text-right">Mau Bersekolah</th>
                  <th className="px-4 py-3 text-right">Tidak Mau Bersekolah</th>
                  <th className="px-4 py-3 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {visibleSummary.map((group) => (
                  <Fragment key={group.kecamatan}>
                    {/* Kecamatan Group Header Row */}
                    <tr className="bg-slate-50/70 font-medium">
                      <td className="px-4 py-3 text-slate-900">
                        Kec. {group.kecamatan}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {group.kelurahanList.length} kelurahan
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-900">
                        {group.total}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-rose-700">
                        {group.ats}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-emerald-700">
                        {group.tidakAts}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-emerald-700">
                        {group.aktif}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-rose-700">
                        {group.tidakAktif}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-blue-700">
                        {group.mauBersekolah}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-amber-700">
                        {group.tidakMauBersekolah}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onFilterByRegion(group.kecamatan)}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline"
                        >
                          <span>Lihat Semua</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>

                    {/* Kelurahan Detail Rows */}
                    {group.kelurahanList.map((kel) => (
                      <tr
                        key={`kel-${group.kecamatan}-${kel.kelurahan}`}
                        className={`transition-colors hover:bg-slate-50 ${
                          kel.total === 0 ? 'text-slate-400' : ''
                        }`}
                      >
                        <td className="px-4 py-2.5 text-slate-400">—</td>
                        <td
                          className={`px-4 py-2.5 ${
                            kel.total === 0 ? 'text-slate-500' : 'text-slate-800'
                          }`}
                        >
                          {kel.kelurahan}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                          {kel.total}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                          <span className={kel.ats > 0 ? 'text-rose-700' : ''}>{kel.ats}</span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                          <span className={kel.tidakAts > 0 ? 'text-emerald-700' : ''}>
                            {kel.tidakAts}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                          <span className={kel.aktif > 0 ? 'text-emerald-700' : ''}>
                            {kel.aktif}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                          <span className={kel.tidakAktif > 0 ? 'text-rose-700' : ''}>
                            {kel.tidakAktif}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                          <span className={kel.mauBersekolah > 0 ? 'text-blue-700' : ''}>
                            {kel.mauBersekolah}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                          <span className={kel.tidakMauBersekolah > 0 ? 'text-amber-700' : ''}>
                            {kel.tidakMauBersekolah}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => onFilterByRegion(group.kecamatan, kel.kelurahan)}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-slate-600 hover:text-blue-700 hover:underline"
                          >
                            <span>Buka Data</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
