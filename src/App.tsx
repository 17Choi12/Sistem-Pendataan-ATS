import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AnalyticsView } from './components/AnalyticsView';
import { AtsDetailModal } from './components/AtsDetailModal';
import { AtsFormModal } from './components/AtsFormModal';
import { AtsTableSection } from './components/AtsTableSection';
import { ConfirmModal } from './components/ConfirmModal';
import { ExportImportView } from './components/ExportImportView';
import { RegionalRecapView } from './components/RegionalRecapView';
import { SummaryStrip } from './components/SummaryStrip';
import { TopBar } from './components/TopBar';
import { useAtsRecords } from './hooks/useAtsRecords';
import { ActiveTab, AtsFormValues, AtsRecord } from './types/ats';
import { downloadExcelTemplate, exportRecordsToExcel } from './utils/atsExportImport';

type ConfirmState =
  | { type: 'delete'; record: AtsRecord }
  | { type: 'bulkDelete'; ids: string[] }
  | { type: 'clearAll' }
  | { type: 'loadSample' }
  | null;

export default function App() {
  const {
    records,
    profile,
    stats,
    kecamatanOptions,
    kelurahanByKecamatan,
    regionalSummary,
    updateProfile,
    addRecord,
    updateRecord,
    deleteRecord,
    bulkUpdateStatus,
    bulkDeleteRecords,
    importRecords,
    clearAllRecords,
    loadSampleRecords,
  } = useAtsRecords();

  const [activeTab, setActiveTab] = useState<ActiveTab>('data');
  const [selectedKecamatan, setSelectedKecamatan] = useState<string>('semua');
  const [selectedKelurahan, setSelectedKelurahan] = useState<string>('semua');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AtsRecord | null>(null);
  const [detailRecord, setDetailRecord] = useState<AtsRecord | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showOnboardingHint, setShowOnboardingHint] = useState<boolean>(() => {
    try {
      return localStorage.getItem('pendataan_ats_hint_dismissed') !== 'true';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleOpenAdd = () => {
    setEditingRecord(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (record: AtsRecord) => {
    setDetailRecord(null);
    setEditingRecord(record);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (values: AtsFormValues) => {
    if (editingRecord) {
      updateRecord(editingRecord.id, values);
      setToastMessage(`Data "${values.namaSiswa}" berhasil diperbarui.`);
    } else {
      addRecord(values);
      setToastMessage(`Data "${values.namaSiswa}" berhasil ditambahkan.`);
    }
    setIsFormOpen(false);
    setEditingRecord(null);
  };

  const handleConfirmAction = () => {
    if (!confirmState) return;
    if (confirmState.type === 'delete') {
      const targetName = confirmState.record.namaSiswa;
      deleteRecord(confirmState.record.id);
      if (detailRecord?.id === confirmState.record.id) {
        setDetailRecord(null);
      }
      setToastMessage(`Data "${targetName}" telah dihapus.`);
    } else if (confirmState.type === 'bulkDelete') {
      bulkDeleteRecords(confirmState.ids);
      setToastMessage(`${confirmState.ids.length} data siswa telah dihapus.`);
    } else if (confirmState.type === 'clearAll') {
      clearAllRecords();
      setSelectedKecamatan('semua');
      setSelectedKelurahan('semua');
      setToastMessage('Seluruh data pendataan berhasil dikosongkan.');
    } else if (confirmState.type === 'loadSample') {
      loadSampleRecords();
      setSelectedKecamatan('semua');
      setSelectedKelurahan('semua');
      setToastMessage('Data contoh berhasil dimuat.');
    }
    setConfirmState(null);
  };

  const handleFilterByRegion = (kecamatan: string, kelurahan?: string) => {
    setSelectedKecamatan(kecamatan);
    setSelectedKelurahan(kelurahan ?? 'semua');
    setActiveTab('data');
  };

  const handlePrintFromExport = () => {
    setActiveTab('data');
    window.setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleExportFilteredExcel = (filtered: AtsRecord[]) => {
    const slug = new Date().toISOString().slice(0, 10);
    exportRecordsToExcel(filtered, `pendataan-ats-${slug}.xlsx`, profile);
    setToastMessage(`Berhasil mengekspor ${filtered.length} data ke file Excel (.xlsx).`);
  };

  const dismissOnboardingHint = () => {
    setShowOnboardingHint(false);
    try {
      localStorage.setItem('pendataan_ats_hint_dismissed', 'true');
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAddNew={handleOpenAdd}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Page Heading */}
        <div className="no-print flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1
              className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]"
              style={{ textWrap: 'balance' }}
            >
              Sistem Pendataan Anak Tidak Sekolah — Kota Pasuruan
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Pencatatan terpadu data siswa putus sekolah, status aktif bersekolah, status ATS,
              kesediaan kembali bersekolah, sekolah tujuan, dan alasan siswa per kecamatan dan
              kelurahan di Kota Pasuruan.
            </p>
          </div>
          <p className="text-xs text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
            {kecamatanOptions.length} kecamatan ·{' '}
            {Object.values(kelurahanByKecamatan).reduce((sum, list) => sum + list.length, 0)}{' '}
            kelurahan
          </p>
        </div>

        {/* Summary KPI Strip */}
        <SummaryStrip
          total={stats.total}
          ats={stats.ats}
          tidakAts={stats.tidakAts}
          aktif={stats.aktif}
          tidakAktif={stats.tidakAktif}
          mauBersekolah={stats.mauBersekolah}
          tidakMauBersekolah={stats.tidakMauBersekolah}
        />

        {/* Dismissible Ready-to-Use Quick Start Bar */}
        {showOnboardingHint && activeTab === 'data' && records.length > 0 && (
          <div className="no-print flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 sm:flex-row sm:items-center">
            <p>
              Siap digunakan untuk pendataan lapangan. Anda dapat langsung menambah atau mengubah
              baris, mengunduh template Excel, atau mengosongkan data contoh untuk mulai dari nol.
            </p>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  downloadExcelTemplate();
                  setToastMessage('Template Excel (.xlsx) berhasil diunduh.');
                }}
                className="cursor-pointer font-medium text-blue-700 hover:text-blue-800 hover:underline whitespace-nowrap"
              >
                Unduh Template Excel
              </button>
              <button
                type="button"
                onClick={() => setConfirmState({ type: 'clearAll' })}
                className="cursor-pointer font-medium text-rose-700 hover:text-rose-800 hover:underline whitespace-nowrap"
              >
                Kosongkan Data Contoh
              </button>
              <button
                type="button"
                onClick={dismissOnboardingHint}
                aria-label="Tutup panduan"
                className="cursor-pointer text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Active Section */}
        {activeTab === 'data' && (
          <AtsTableSection
            records={records}
            profile={profile}
            kecamatanOptions={kecamatanOptions}
            kelurahanByKecamatan={kelurahanByKecamatan}
            selectedKecamatan={selectedKecamatan}
            selectedKelurahan={selectedKelurahan}
            onKecamatanChange={setSelectedKecamatan}
            onKelurahanChange={setSelectedKelurahan}
            onAddNew={handleOpenAdd}
            onLoadSample={loadSampleRecords}
            onViewDetail={(rec) => setDetailRecord(rec)}
            onEdit={handleOpenEdit}
            onDelete={(rec) => setConfirmState({ type: 'delete', record: rec })}
            onBulkUpdateStatus={(ids, statusAktif, statusAts) => {
              bulkUpdateStatus(ids, statusAktif, statusAts);
              setToastMessage(`${ids.length} data siswa diperbarui ke ${statusAktif} · ${statusAts}.`);
            }}
            onBulkDelete={(ids) => setConfirmState({ type: 'bulkDelete', ids })}
            onExportFilteredExcel={handleExportFilteredExcel}
          />
        )}

        {activeTab === 'ringkasan' && (
          <AnalyticsView records={records} onAddNew={handleOpenAdd} />
        )}

        {activeTab === 'wilayah' && (
          <RegionalRecapView
            regionalSummary={regionalSummary}
            onFilterByRegion={handleFilterByRegion}
          />
        )}

        {activeTab === 'ekspor' && (
          <ExportImportView
            records={records}
            profile={profile}
            onUpdateProfile={(next) => {
              updateProfile(next);
              setToastMessage('Identitas kop laporan berhasil disimpan.');
            }}
            onImportRecords={(imported, mode) => {
              importRecords(imported, mode);
              setToastMessage(`Berhasil mengimpor ${imported.length} data siswa.`);
            }}
            onRequestClearAll={() => setConfirmState({ type: 'clearAll' })}
            onRequestLoadSample={() => setConfirmState({ type: 'loadSample' })}
            onPrintTable={handlePrintFromExport}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>Sistem Pendataan Anak Tidak Sekolah (ATS)</span>
          <span>Data tersimpan otomatis pada peramban lokal Anda</span>
        </div>
      </footer>

      {/* Form Modal */}
      <AtsFormModal
        isOpen={isFormOpen}
        editingRecord={editingRecord}
        existingRecords={records}
        kecamatanSuggestions={kecamatanOptions}
        kelurahanByKecamatan={kelurahanByKecamatan}
        onClose={() => {
          setIsFormOpen(false);
          setEditingRecord(null);
        }}
        onSubmit={handleFormSubmit}
      />

      {/* Detail Drawer */}
      <AtsDetailModal
        record={detailRecord}
        onClose={() => setDetailRecord(null)}
        onEdit={handleOpenEdit}
        onDelete={(rec) => setConfirmState({ type: 'delete', record: rec })}
      />

      {/* Confirmation Dialog */}
      <ConfirmModal
        isOpen={confirmState !== null}
        title={
          confirmState?.type === 'delete'
            ? `Hapus data "${confirmState.record.namaSiswa}"?`
            : confirmState?.type === 'bulkDelete'
            ? `Hapus ${confirmState.ids.length} data siswa terpilih?`
            : confirmState?.type === 'clearAll'
            ? 'Kosongkan seluruh data pendataan?'
            : 'Muat ulang contoh data?'
        }
        description={
          confirmState?.type === 'delete'
            ? 'Data siswa ini akan dihapus permanen dari daftar pendataan dan nomor urut akan disesuaikan kembali.'
            : confirmState?.type === 'bulkDelete'
            ? 'Seluruh data siswa yang dicentang akan dihapus permanen dan nomor urut tabel akan disusun ulang.'
            : confirmState?.type === 'clearAll'
            ? 'Seluruh catatan siswa ATS di penyimpanan lokal akan dihapus. Sebaiknya unduh cadangan Excel atau JSON terlebih dahulu.'
            : 'Data yang ada saat ini akan diganti dengan 10 contoh data pendataan Anak Tidak Sekolah.'
        }
        confirmLabel={
          confirmState?.type === 'delete' || confirmState?.type === 'bulkDelete'
            ? 'Hapus Data'
            : confirmState?.type === 'clearAll'
            ? 'Ya, Kosongkan'
            : 'Muat Contoh'
        }
        isDestructive={confirmState?.type !== 'loadSample'}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      {/* Non-blocking Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Tutup notifikasi"
            className="ml-2 cursor-pointer text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
