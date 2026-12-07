import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileSpreadsheet,
  Pencil,
  Printer,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  AtsRecord,
  ReportProfile,
  SortDirection,
  SortField,
  StatusAktifBersekolah,
  StatusAts,
  StatusFilter,
} from '../types/ats';

interface AtsTableSectionProps {
  records: AtsRecord[];
  profile: ReportProfile;
  kecamatanOptions: string[];
  kelurahanByKecamatan: Record<string, string[]>;
  selectedKecamatan: string;
  selectedKelurahan: string;
  onKecamatanChange: (val: string) => void;
  onKelurahanChange: (val: string) => void;
  onAddNew: () => void;
  onLoadSample: () => void;
  onViewDetail: (record: AtsRecord) => void;
  onEdit: (record: AtsRecord) => void;
  onDelete: (record: AtsRecord) => void;
  onBulkUpdateStatus: (
    ids: string[],
    statusAktif: StatusAktifBersekolah,
    statusAts: StatusAts
  ) => void;
  onBulkDelete: (ids: string[]) => void;
  onExportFilteredExcel: (filtered: AtsRecord[]) => void;
}

const STATUS_TABS: { id: StatusFilter; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'ats', label: 'ATS' },
  { id: 'tidak_ats', label: 'Tidak ATS' },
  { id: 'aktif', label: 'Aktif' },
  { id: 'tidak_aktif', label: 'Tidak Aktif' },
  { id: 'mau', label: 'Mau Bersekolah' },
  { id: 'tidak_mau', label: 'Tidak Mau Bersekolah' },
];

export function AtsTableSection({
  records,
  profile,
  kecamatanOptions,
  kelurahanByKecamatan,
  selectedKecamatan,
  selectedKelurahan,
  onKecamatanChange,
  onKelurahanChange,
  onAddNew,
  onLoadSample,
  onViewDetail,
  onEdit,
  onDelete,
  onBulkUpdateStatus,
  onBulkDelete,
  onExportFilteredExcel,
}: AtsTableSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('semua');
  const [sortField, setSortField] = useState<SortField>('no');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const availableKelurahan = useMemo(() => {
    if (selectedKecamatan !== 'semua') {
      return kelurahanByKecamatan[selectedKecamatan] ?? [];
    }
    const all = new Set<string>();
    Object.values(kelurahanByKecamatan).forEach((list) => {
      list.forEach((k) => all.add(k));
    });
    return Array.from(all).sort((a, b) => a.localeCompare(b, 'id'));
  }, [kelurahanByKecamatan, selectedKecamatan]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (selectedKecamatan !== 'semua' && rec.kecamatan !== selectedKecamatan) {
        return false;
      }
      if (selectedKelurahan !== 'semua' && rec.kelurahan !== selectedKelurahan) {
        return false;
      }
      if (statusFilter === 'ats' && rec.statusAts !== 'ATS') {
        return false;
      }
      if (statusFilter === 'tidak_ats' && rec.statusAts !== 'Tidak ATS') {
        return false;
      }
      if (statusFilter === 'aktif' && rec.statusAktifBersekolah !== 'Aktif') {
        return false;
      }
      if (statusFilter === 'tidak_aktif' && rec.statusAktifBersekolah !== 'Tidak Aktif') {
        return false;
      }
      if (statusFilter === 'mau' && !rec.mauBersekolah) {
        return false;
      }
      if (statusFilter === 'tidak_mau' && !rec.tidakMauBersekolah) {
        return false;
      }
      if (q) {
        const hay = [
          String(rec.no),
          rec.namaSiswa,
          rec.kecamatan,
          rec.kelurahan,
          rec.asalSekolah,
          rec.sekolahTujuan,
          rec.statusAts,
          rec.alasanSiswa,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    records,
    searchQuery,
    selectedKecamatan,
    selectedKelurahan,
    statusFilter,
  ]);

  const sortedRecords = useMemo(() => {
    const copy = [...filteredRecords];
    copy.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'no') {
        comparison = a.no - b.no;
      } else {
        comparison = a[sortField].localeCompare(b[sortField], 'id');
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
    return copy;
  }, [filteredRecords, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedRecords.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRecords.slice(start, start + pageSize);
  }, [sortedRecords, currentPage, pageSize]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedKecamatan !== 'semua' ||
    selectedKelurahan !== 'semua' ||
    statusFilter !== 'semua';

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setPage(1);
  };

  const resetFilters = () => {
    setSearchQuery('');
    onKecamatanChange('semua');
    onKelurahanChange('semua');
    setStatusFilter('semua');
    setPage(1);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
    );
  };

  const validSelectedIds = useMemo(() => {
    const existingSet = new Set(records.map((r) => r.id));
    return selectedIds.filter((id) => existingSet.has(id));
  }, [records, selectedIds]);

  const pageIds = useMemo(() => paginatedRecords.map((r) => r.id), [paginatedRecords]);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => validSelectedIds.includes(id));

  const toggleSelectAllOnPage = () => {
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedRecords = useMemo(() => {
    const set = new Set(validSelectedIds);
    return sortedRecords.filter((r) => set.has(r.id));
  }, [sortedRecords, validSelectedIds]);

  return (
    <section aria-label="Daftar pendataan siswa ATS" className="space-y-4">
      {/* Print Header */}
      <div className="hidden print-only mb-4 border-b border-slate-300 pb-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          {profile.instansi || 'Pendataan Anak Tidak Sekolah'}
          {profile.unitKerja ? ` · ${profile.unitKerja}` : ''}
        </p>
        <h1 className="font-display mt-0.5 text-xl font-bold text-slate-900">
          Daftar Pendataan Anak Tidak Sekolah (ATS)
          {profile.tahunPendataan ? ` Tahun ${profile.tahunPendataan}` : ''}
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Total data ditampilkan: {sortedRecords.length} siswa · Dicetak pada{' '}
          {new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date())}
          {profile.namaPetugas ? ` · Petugas: ${profile.namaPetugas}` : ''}
        </p>
      </div>

      {/* Filter & Action Toolbar */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 lg:max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama siswa, sekolah asal, tujuan, atau alasan..."
              aria-label="Cari data siswa ATS"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          {/* Regional Selectors + Quick Export */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter Kecamatan"
              value={selectedKecamatan}
              onChange={(e) => {
                onKecamatanChange(e.target.value);
                onKelurahanChange('semua');
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="semua">Semua Kecamatan</option>
              {kecamatanOptions.map((kec) => (
                <option key={kec} value={kec}>
                  Kec. {kec}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter Kelurahan"
              value={selectedKelurahan}
              onChange={(e) => {
                onKelurahanChange(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="semua">Semua Kelurahan</option>
              {availableKelurahan.map((kel) => (
                <option key={kel} value={kel}>
                  Kel. {kel}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onExportFilteredExcel(sortedRecords)}
              disabled={sortedRecords.length === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Unduh Excel</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              disabled={sortedRecords.length === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Printer className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Cetak</span>
            </button>
          </div>
        </div>

        {/* Segmented Status Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setStatusFilter(tab.id);
                    setPage(1);
                  }}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="tabular-nums">
              Menampilkan <strong className="text-slate-800">{sortedRecords.length}</strong> dari{' '}
              <strong className="text-slate-800">{records.length}</strong> data
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-blue-700 hover:text-blue-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {validSelectedIds.length > 0 && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs">
          <span className="font-semibold text-blue-900 tabular-nums">
            {validSelectedIds.length} siswa dipilih
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onBulkUpdateStatus(validSelectedIds, 'Aktif', 'Tidak ATS');
                setSelectedIds([]);
              }}
              className="cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-1.5 font-medium text-emerald-700 transition-colors hover:bg-emerald-50 whitespace-nowrap"
            >
              Tandai Aktif &amp; Tidak ATS
            </button>
            <button
              type="button"
              onClick={() => {
                onBulkUpdateStatus(validSelectedIds, 'Tidak Aktif', 'ATS');
                setSelectedIds([]);
              }}
              className="cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-1.5 font-medium text-rose-700 transition-colors hover:bg-rose-50 whitespace-nowrap"
            >
              Tandai Tidak Aktif &amp; ATS
            </button>
            <button
              type="button"
              onClick={() => onExportFilteredExcel(selectedRecords)}
              className="cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              Ekspor Terpilih (.xlsx)
            </button>
            <button
              type="button"
              onClick={() => {
                onBulkDelete(validSelectedIds);
                setSelectedIds([]);
              }}
              className="cursor-pointer rounded-md border border-rose-200 bg-white px-3 py-1.5 font-medium text-rose-700 transition-colors hover:bg-rose-50 whitespace-nowrap"
            >
              Hapus Terpilih
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="cursor-pointer px-2 py-1.5 font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Main Table Container */}
      <div className="print-table-container overflow-hidden rounded-xl border border-slate-200 bg-white">
        {records.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Belum ada data siswa ATS
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              Mulai pendataan dengan menambahkan catatan siswa baru atau muat data contoh
              untuk melihat format tabel dan rekap wilayah.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onAddNew}
                className="cursor-pointer rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
              >
                Tambah Data Pertama
              </button>
              <button
                type="button"
                onClick={onLoadSample}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Muat Contoh Data
              </button>
            </div>
          </div>
        ) : sortedRecords.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Tidak ada data yang cocok
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              Coba ubah kata kunci pencarian atau setel ulang filter wilayah dan status.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1180px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="no-print w-10 px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={allPageSelected}
                        onChange={toggleSelectAllOnPage}
                        aria-label="Pilih semua siswa di halaman ini"
                        className="h-4 w-4 cursor-pointer rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                      />
                    </th>
                    <th className="w-16 px-3.5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('no')}
                        className="inline-flex cursor-pointer items-center justify-end gap-1 hover:text-slate-900"
                      >
                        <span>No</span>
                        {renderSortIcon('no')}
                      </button>
                    </th>
                    <th className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort('namaSiswa')}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-slate-900"
                      >
                        <span>Nama Siswa</span>
                        {renderSortIcon('namaSiswa')}
                      </button>
                    </th>
                    <th className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort('kecamatan')}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-slate-900"
                      >
                        <span>Kecamatan</span>
                        {renderSortIcon('kecamatan')}
                      </button>
                    </th>
                    <th className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort('kelurahan')}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-slate-900"
                      >
                        <span>Kelurahan</span>
                        {renderSortIcon('kelurahan')}
                      </button>
                    </th>
                    <th className="px-3.5 py-3">Asal Sekolah</th>
                    <th className="px-3.5 py-3">Sekolah Tujuan</th>
                    <th className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort('statusAktifBersekolah')}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                      >
                        <span>Status Aktif Bersekolah</span>
                        {renderSortIcon('statusAktifBersekolah')}
                      </button>
                    </th>
                    <th className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort('statusAts')}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                      >
                        <span>Status ATS</span>
                        {renderSortIcon('statusAts')}
                      </button>
                    </th>
                    <th className="px-3.5 py-3 text-center whitespace-nowrap">
                      Mau Bersekolah
                    </th>
                    <th className="px-3.5 py-3 text-center whitespace-nowrap">
                      Tidak Mau Bersekolah
                    </th>
                    <th className="px-3.5 py-3">Alasan Siswa</th>
                    <th className="no-print w-28 px-3.5 py-3 text-right">Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 bg-white">
                  {paginatedRecords.map((rec) => (
                    <tr
                      key={rec.id}
                      className={`transition-colors hover:bg-slate-50/80 ${
                        validSelectedIds.includes(rec.id) ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      <td className="no-print px-3 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={validSelectedIds.includes(rec.id)}
                          onChange={() => toggleSelectRow(rec.id)}
                          aria-label={`Pilih ${rec.namaSiswa}`}
                          className="h-4 w-4 cursor-pointer rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                        />
                      </td>
                      <td className="px-3.5 py-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                        {rec.no}
                      </td>
                      <td className="px-3.5 py-3 font-medium text-slate-900">
                        <button
                          type="button"
                          onClick={() => onViewDetail(rec)}
                          className="cursor-pointer text-left hover:text-blue-700 hover:underline focus-visible:outline-none focus-visible:underline"
                        >
                          {rec.namaSiswa}
                        </button>
                      </td>
                      <td className="px-3.5 py-3 text-slate-700">{rec.kecamatan}</td>
                      <td className="px-3.5 py-3 text-slate-700">{rec.kelurahan}</td>
                      <td className="px-3.5 py-3 text-slate-700">{rec.asalSekolah}</td>
                      <td className="px-3.5 py-3 text-slate-700">
                        {rec.sekolahTujuan || '-'}
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            rec.statusAktifBersekolah === 'Aktif'
                              ? 'text-emerald-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {rec.statusAktifBersekolah}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            rec.statusAts === 'ATS'
                              ? 'text-rose-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          {rec.statusAts}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 text-center whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            rec.mauBersekolah ? 'text-blue-700' : 'text-slate-400'
                          }`}
                        >
                          {rec.mauBersekolah ? 'Ya' : '—'}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 text-center whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            rec.tidakMauBersekolah ? 'text-amber-700' : 'text-slate-400'
                          }`}
                        >
                          {rec.tidakMauBersekolah ? 'Ya' : '—'}
                        </span>
                      </td>
                      <td className="max-w-[240px] px-3.5 py-3 text-slate-600">
                        <span
                          title={rec.alasanSiswa}
                          className="block truncate"
                        >
                          {rec.alasanSiswa}
                        </span>
                      </td>
                      <td className="no-print px-3.5 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onViewDetail(rec)}
                            title="Lihat detail"
                            aria-label={`Lihat detail ${rec.namaSiswa}`}
                            className="cursor-pointer rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(rec)}
                            title="Ubah data"
                            aria-label={`Ubah data ${rec.namaSiswa}`}
                            className="cursor-pointer rounded-md p-1.5 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(rec)}
                            title="Hapus data"
                            aria-label={`Hapus data ${rec.namaSiswa}`}
                            className="cursor-pointer rounded-md p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="no-print flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/50 px-4 py-3 text-xs text-slate-600 sm:flex-row">
              <div className="flex items-center gap-2">
                <label htmlFor="pageSizeSelect">Baris per halaman:</label>
                <select
                  id="pageSizeSelect"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
                <span className="ml-2 tabular-nums">
                  Halaman {currentPage} dari {totalPages}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Print Signature Footer */}
      {sortedRecords.length > 0 && (
        <div className="hidden print-only mt-8 flex justify-end text-xs text-slate-700">
          <div className="w-64 text-center">
            <p>
              Dicetak pada{' '}
              {new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date())}
            </p>
            <p className="mt-1 font-medium">
              {profile.unitKerja || 'Petugas Pendataan ATS'}
            </p>
            <div className="h-14" />
            <p className="border-t border-slate-400 pt-1 font-semibold text-slate-900">
              {profile.namaPetugas || '( .................................... )'}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
