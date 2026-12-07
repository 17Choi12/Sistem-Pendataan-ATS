import { Pencil, Trash2, X } from 'lucide-react';
import { AtsRecord } from '../types/ats';

interface AtsDetailModalProps {
  record: AtsRecord | null;
  onClose: () => void;
  onEdit: (record: AtsRecord) => void;
  onDelete: (record: AtsRecord) => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AtsDetailModal({
  record,
  onClose,
  onEdit,
  onDelete,
}: AtsDetailModalProps) {
  if (!record) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-drawer-title"
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <p className="font-mono text-xs font-medium text-slate-500 tabular-nums">
              Nomor Urut #{record.no}
            </p>
            <h2
              id="detail-drawer-title"
              className="font-display mt-0.5 text-lg font-semibold text-slate-900"
            >
              {record.namaSiswa}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <dl className="divide-y divide-slate-100 text-sm">
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-slate-500">No</dt>
              <dd className="col-span-2 font-mono font-medium text-slate-900 tabular-nums">
                {record.no}
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-slate-500">Nama Siswa</dt>
              <dd className="col-span-2 font-medium text-slate-900">{record.namaSiswa}</dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-slate-500">Kecamatan</dt>
              <dd className="col-span-2 text-slate-900">{record.kecamatan}</dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-slate-500">Kelurahan</dt>
              <dd className="col-span-2 text-slate-900">{record.kelurahan}</dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-slate-500">Asal Sekolah</dt>
              <dd className="col-span-2 text-slate-900">{record.asalSekolah}</dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-slate-500">Sekolah Tujuan</dt>
              <dd className="col-span-2 text-slate-900">{record.sekolahTujuan || '-'}</dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-slate-500">Status Aktif Bersekolah</dt>
              <dd
                className={`col-span-2 font-medium ${
                  record.statusAktifBersekolah === 'Aktif'
                    ? 'text-emerald-700'
                    : 'text-rose-700'
                }`}
              >
                {record.statusAktifBersekolah}
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-slate-500">Status ATS</dt>
              <dd
                className={`col-span-2 font-medium ${
                  record.statusAts === 'ATS' ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                {record.statusAts}
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-slate-500">Mau Bersekolah</dt>
              <dd
                className={`col-span-2 font-medium ${
                  record.mauBersekolah ? 'text-blue-700' : 'text-slate-500'
                }`}
              >
                {record.mauBersekolah ? 'Ya' : 'Tidak'}
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-slate-500">Tidak Mau Bersekolah</dt>
              <dd
                className={`col-span-2 font-medium ${
                  record.tidakMauBersekolah ? 'text-amber-700' : 'text-slate-500'
                }`}
              >
                {record.tidakMauBersekolah ? 'Ya' : 'Tidak'}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-slate-500">Alasan Siswa</dt>
              <dd className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-800 leading-relaxed">
                {record.alasanSiswa}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-slate-200 pt-4 text-xs text-slate-500 space-y-1">
            <p>Dicatat: {formatDateTime(record.createdAt)}</p>
            <p>Diperbarui: {formatDateTime(record.updatedAt)}</p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={() => onDelete(record)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Hapus</span>
          </button>
          <button
            type="button"
            onClick={() => onEdit(record)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>Ubah Data</span>
          </button>
        </div>
      </div>
    </div>
  );
}
