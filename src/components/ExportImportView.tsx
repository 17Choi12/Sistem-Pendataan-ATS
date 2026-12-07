import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  FileSpreadsheet,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { AtsRecord, ReportProfile } from '../types/ats';
import {
  CSV_HEADERS,
  downloadExcelTemplate,
  exportRecordsToCsv,
  exportRecordsToExcel,
  exportRecordsToJson,
  parseCsvToRecords,
  parseExcelToRecords,
} from '../utils/atsExportImport';

interface ExportImportViewProps {
  records: AtsRecord[];
  profile: ReportProfile;
  onUpdateProfile: (profile: ReportProfile) => void;
  onImportRecords: (newRecords: AtsRecord[], mode: 'append' | 'replace') => void;
  onRequestClearAll: () => void;
  onRequestLoadSample: () => void;
  onPrintTable: () => void;
}

export function ExportImportView({
  records,
  profile,
  onUpdateProfile,
  onImportRecords,
  onRequestClearAll,
  onRequestLoadSample,
  onPrintTable,
}: ExportImportViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [draftProfile, setDraftProfile] = useState<ReportProfile>(profile);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setDraftProfile(profile);
  }, [profile]);

  const todaySlug = new Date().toISOString().slice(0, 10);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      instansi: draftProfile.instansi.trim(),
      unitKerja: draftProfile.unitKerja.trim(),
      namaPetugas: draftProfile.namaPetugas.trim(),
      tahunPendataan: draftProfile.tahunPendataan.trim(),
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);

    try {
      const lowerName = file.name.toLowerCase();
      if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
        const buffer = await file.arrayBuffer();
        const parsed = parseExcelToRecords(buffer, records.length + 1);
        onImportRecords(parsed, importMode);
        setFeedback({
          type: 'success',
          message: `Berhasil mengimpor ${parsed.length} data siswa dari file Excel.`,
        });
      } else if (lowerName.endsWith('.json')) {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) {
          throw new Error('Format JSON harus berupa array data siswa.');
        }
        onImportRecords(parsed as AtsRecord[], importMode);
        setFeedback({
          type: 'success',
          message: `Berhasil mengimpor ${parsed.length} data siswa dari JSON.`,
        });
      } else {
        const text = await file.text();
        const parsed = parseCsvToRecords(text, records.length + 1);
        onImportRecords(parsed, importMode);
        setFeedback({
          type: 'success',
          message: `Berhasil mengimpor ${parsed.length} data siswa dari file CSV.`,
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Gagal membaca file. Pastikan format Excel, CSV, atau JSON sesuai kolom pendataan.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <section aria-label="Ekspor, cetak, dan impor data ATS" className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Export & Print Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Ekspor Excel &amp; Cetak Laporan
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Unduh buku kerja Microsoft Excel (.xlsx) berisi 3 lembar lengkap (Data Siswa ATS,
            Rekap Wilayah, dan Ringkasan) untuk {records.length} data siswa.
          </p>

          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <p className="font-medium text-slate-800">Urutan 11 kolom pada lembar Data Siswa ATS:</p>
            <p className="mt-1 leading-relaxed">{CSV_HEADERS.join(' · ')}</p>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={records.length === 0}
              onClick={() =>
                exportRecordsToExcel(records, `pendataan-ats-${todaySlug}.xlsx`, profile)
              }
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Unduh Excel (.xlsx)</span>
            </button>

            <button
              type="button"
              disabled={records.length === 0}
              onClick={() =>
                exportRecordsToCsv(records, `pendataan-ats-${todaySlug}.csv`)
              }
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Unduh CSV</span>
            </button>

            <button
              type="button"
              disabled={records.length === 0}
              onClick={() =>
                exportRecordsToJson(records, `cadangan-ats-${todaySlug}.json`)
              }
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Cadangan JSON</span>
            </button>

            <button
              type="button"
              disabled={records.length === 0}
              onClick={onPrintTable}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Printer className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Cetak Tabel</span>
            </button>
          </div>
        </div>

        {/* Import Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Impor Data Excel / CSV / JSON
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Muat data pendataan massal dari file Microsoft Excel (.xlsx / .xls), spreadsheet CSV,
            atau file cadangan JSON.
          </p>

          <div className="mt-4">
            <span className="block text-xs font-medium text-slate-700">Mode Impor:</span>
            <div className="mt-1.5 inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setImportMode('append')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  importMode === 'append'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tambahkan ke Data Ada
              </button>
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  importMode === 'replace'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Ganti Semua Data
              </button>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv,.json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
            >
              <Upload className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>Pilih File Excel / CSV / JSON</span>
            </button>

            <button
              type="button"
              onClick={() => downloadExcelTemplate()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Unduh Template Excel</span>
            </button>
          </div>

          {feedback && (
            <p
              className={`mt-4 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
                feedback.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              {feedback.message}
            </p>
          )}
        </div>
      </div>

      {/* Identitas Kop Laporan & Petugas */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Identitas Wilayah &amp; Kop Laporan
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Informasi ini otomatis dicantumkan pada header laporan Excel (.xlsx) dan halaman
              cetak resmi.
            </p>
          </div>
          {profileSaved && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tersimpan</span>
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="prof-instansi" className="block text-xs font-medium text-slate-700">
              Instansi / Pemerintah Daerah
            </label>
            <input
              id="prof-instansi"
              type="text"
              value={draftProfile.instansi}
              onChange={(e) =>
                setDraftProfile({ ...draftProfile, instansi: e.target.value })
              }
              placeholder="Contoh: Dinas Pendidikan dan Kebudayaan Kota Pasuruan"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div>
            <label htmlFor="prof-unit" className="block text-xs font-medium text-slate-700">
              Unit / Kecamatan / Desa
            </label>
            <input
              id="prof-unit"
              type="text"
              value={draftProfile.unitKerja}
              onChange={(e) =>
                setDraftProfile({ ...draftProfile, unitKerja: e.target.value })
              }
              placeholder="Contoh: Kecamatan Bugul Kidul"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div>
            <label htmlFor="prof-petugas" className="block text-xs font-medium text-slate-700">
              Nama Petugas Pendata
            </label>
            <input
              id="prof-petugas"
              type="text"
              value={draftProfile.namaPetugas}
              onChange={(e) =>
                setDraftProfile({ ...draftProfile, namaPetugas: e.target.value })
              }
              placeholder="Contoh: Moch. Choirul Anam"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div>
            <label htmlFor="prof-tahun" className="block text-xs font-medium text-slate-700">
              Tahun Pendataan
            </label>
            <input
              id="prof-tahun"
              type="text"
              value={draftProfile.tahunPendataan}
              onChange={(e) =>
                setDraftProfile({ ...draftProfile, tahunPendataan: e.target.value })
              }
              placeholder="2026"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            Simpan Identitas Laporan
          </button>
        </div>
      </form>

      {/* Data Reset / Maintenance */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Pengaturan Penyimpanan Lokal
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Data tersimpan otomatis di peramban perangkat ini. Anda dapat memuat ulang contoh
              data atau mengosongkan tabel untuk memulai pendataan baru.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onRequestLoadSample}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Muat Contoh Data</span>
            </button>
            <button
              type="button"
              disabled={records.length === 0}
              onClick={onRequestClearAll}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kosongkan Semua Data</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
