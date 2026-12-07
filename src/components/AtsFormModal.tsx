import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { KOTA_PASURUAN_KECAMATAN, KOTA_PASURUAN_WILAYAH } from '../data/kotaPasuruanWilayah';
import {
  AtsFormValues,
  AtsRecord,
  PRESET_ALASAN_SISWA,
  PRESET_ASAL_SEKOLAH,
  StatusAktifBersekolah,
  StatusAts,
} from '../types/ats';

interface AtsFormModalProps {
  isOpen: boolean;
  editingRecord: AtsRecord | null;
  existingRecords: AtsRecord[];
  kecamatanSuggestions: string[];
  kelurahanByKecamatan: Record<string, string[]>;
  onClose: () => void;
  onSubmit: (values: AtsFormValues) => void;
}

const EMPTY_FORM: AtsFormValues = {
  namaSiswa: '',
  kecamatan: '',
  kelurahan: '',
  asalSekolah: '',
  sekolahTujuan: '',
  statusAktifBersekolah: 'Tidak Aktif',
  statusAts: 'ATS',
  mauBersekolah: true,
  tidakMauBersekolah: false,
  alasanSiswa: '',
};

export function AtsFormModal({
  isOpen,
  editingRecord,
  existingRecords,
  kecamatanSuggestions,
  kelurahanByKecamatan,
  onClose,
  onSubmit,
}: AtsFormModalProps) {
  const [form, setForm] = useState<AtsFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof AtsFormValues, string>>>({});
  const [manualRegionMode, setManualRegionMode] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setForm({
        namaSiswa: editingRecord.namaSiswa,
        kecamatan: editingRecord.kecamatan,
        kelurahan: editingRecord.kelurahan,
        asalSekolah: editingRecord.asalSekolah,
        sekolahTujuan: editingRecord.sekolahTujuan,
        statusAktifBersekolah: editingRecord.statusAktifBersekolah,
        statusAts: editingRecord.statusAts,
        mauBersekolah: editingRecord.mauBersekolah,
        tidakMauBersekolah: editingRecord.tidakMauBersekolah,
        alasanSiswa: editingRecord.alasanSiswa,
      });
      const inKotaPasuruan =
        KOTA_PASURUAN_KECAMATAN.includes(editingRecord.kecamatan) &&
        (KOTA_PASURUAN_WILAYAH[editingRecord.kecamatan] ?? []).includes(
          editingRecord.kelurahan
        );
      setManualRegionMode(!inKotaPasuruan);
    } else {
      setForm(EMPTY_FORM);
      setManualRegionMode(false);
    }
    setErrors({});
  }, [isOpen, editingRecord]);

  if (!isOpen) return null;

  const kelurahanSuggestions = KOTA_PASURUAN_WILAYAH[form.kecamatan.trim()] ?? [];
  const customKecamatanSuggestions = kecamatanSuggestions.filter(
    (k) => !KOTA_PASURUAN_KECAMATAN.includes(k)
  );
  const customKelurahanSuggestions = (kelurahanByKecamatan[form.kecamatan.trim()] ?? []).filter(
    (k) => !(KOTA_PASURUAN_WILAYAH[form.kecamatan.trim()] ?? []).includes(k)
  );

  const handleKesediaanChange = (mau: boolean) => {
    setForm((prev) => ({
      ...prev,
      mauBersekolah: mau,
      tidakMauBersekolah: !mau,
      sekolahTujuan: !mau && prev.sekolahTujuan.trim() === '' ? '-' : prev.sekolahTujuan,
    }));
  };

  const handleStatusChange = (status: StatusAktifBersekolah) => {
    setForm((prev) => ({
      ...prev,
      statusAktifBersekolah: status,
      statusAts: status === 'Aktif' ? 'Tidak ATS' : 'ATS',
    }));
  };

  const handleStatusAtsChange = (statusAts: StatusAts) => {
    setForm((prev) => ({
      ...prev,
      statusAts,
    }));
  };

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof AtsFormValues, string>> = {};

    if (!form.namaSiswa.trim()) {
      nextErrors.namaSiswa = 'Nama siswa wajib diisi.';
    }
    if (!form.kecamatan.trim()) {
      nextErrors.kecamatan = 'Kecamatan wajib diisi.';
    }
    if (!form.kelurahan.trim()) {
      nextErrors.kelurahan = 'Kelurahan wajib diisi.';
    }
    if (!form.asalSekolah.trim()) {
      nextErrors.asalSekolah = 'Asal sekolah atau keterangan sebelumnya wajib diisi.';
    }
    if (form.mauBersekolah && !form.sekolahTujuan.trim()) {
      nextErrors.sekolahTujuan = 'Sekolah tujuan wajib diisi jika siswa mau bersekolah.';
    }
    if (!form.alasanSiswa.trim()) {
      nextErrors.alasanSiswa = 'Alasan siswa wajib diisi untuk keperluan pendampingan.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      ...form,
      namaSiswa: form.namaSiswa.trim(),
      kecamatan: form.kecamatan.trim(),
      kelurahan: form.kelurahan.trim(),
      asalSekolah: form.asalSekolah.trim(),
      sekolahTujuan: form.sekolahTujuan.trim() || '-',
      alasanSiswa: form.alasanSiswa.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ats-form-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="ats-form-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              {editingRecord
                ? `Ubah Data Siswa (No. ${editingRecord.no})`
                : 'Tambah Data Anak Tidak Sekolah'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Lengkapi seluruh kolom pendataan sesuai kondisi lapangan siswa.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={validateAndSubmit} className="overflow-y-auto px-6 py-5 space-y-5">
          {/* Nama Siswa */}
          <div>
            <label
              htmlFor="namaSiswa"
              className="block text-sm font-medium text-slate-800"
            >
              Nama Siswa <span className="text-rose-600">*</span>
            </label>
            <input
              id="namaSiswa"
              type="text"
              value={form.namaSiswa}
              onChange={(e) => {
                setForm({ ...form, namaSiswa: e.target.value });
                if (errors.namaSiswa) setErrors({ ...errors, namaSiswa: undefined });
              }}
              placeholder="Contoh: Rizky Pratama Putra"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {errors.namaSiswa && (
              <p className="mt-1 text-xs text-rose-600">{errors.namaSiswa}</p>
            )}
            {!editingRecord &&
              form.namaSiswa.trim().length > 2 &&
              existingRecords.some(
                (r) =>
                  r.namaSiswa.trim().toLowerCase() === form.namaSiswa.trim().toLowerCase() &&
                  (!form.kelurahan.trim() ||
                    r.kelurahan.trim().toLowerCase() === form.kelurahan.trim().toLowerCase())
              ) && (
                <p className="mt-1.5 rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
                  Catatan: Nama siswa yang sama sudah tercatat di daftar pendataan. Pastikan
                  bukan entri ganda.
                </p>
              )}
          </div>

          {/* Kecamatan & Kelurahan */}
          <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3.5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs font-medium text-slate-700">Asal Wilayah Domisili</span>
              <div className="inline-flex rounded-lg bg-slate-200/80 p-0.5 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    setManualRegionMode(false);
                    if (!KOTA_PASURUAN_KECAMATAN.includes(form.kecamatan)) {
                      setForm({ ...form, kecamatan: '', kelurahan: '' });
                    }
                  }}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    !manualRegionMode
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Kota Pasuruan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setManualRegionMode(true);
                    if (KOTA_PASURUAN_KECAMATAN.includes(form.kecamatan)) {
                      setForm({ ...form, kecamatan: '', kelurahan: '' });
                    }
                  }}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    manualRegionMode
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Luar Kota Pasuruan (Manual)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="kecamatan"
                  className="block text-sm font-medium text-slate-800"
                >
                  Kecamatan <span className="text-rose-600">*</span>
                </label>
                {manualRegionMode ? (
                  <>
                    <input
                      id="kecamatan"
                      type="text"
                      list="luar-kota-kecamatan"
                      value={form.kecamatan}
                      onChange={(e) => {
                        setForm({ ...form, kecamatan: e.target.value });
                        if (errors.kecamatan) setErrors({ ...errors, kecamatan: undefined });
                      }}
                      placeholder="Contoh: Kraton (Kab. Pasuruan)"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                    <datalist id="luar-kota-kecamatan">
                      {customKecamatanSuggestions.map((kec) => (
                        <option key={kec} value={kec} />
                      ))}
                    </datalist>
                  </>
                ) : (
                  <select
                    id="kecamatan"
                    value={form.kecamatan}
                    onChange={(e) => {
                      const nextKec = e.target.value;
                      if (nextKec === '__LUAR_KOTA__') {
                        setManualRegionMode(true);
                        setForm({ ...form, kecamatan: '', kelurahan: '' });
                        return;
                      }
                      const validKel = KOTA_PASURUAN_WILAYAH[nextKec] ?? [];
                      setForm({
                        ...form,
                        kecamatan: nextKec,
                        kelurahan: validKel.includes(form.kelurahan) ? form.kelurahan : '',
                      });
                      if (errors.kecamatan) setErrors({ ...errors, kecamatan: undefined });
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  >
                    <option value="">Pilih Kecamatan (Kota Pasuruan)</option>
                    {KOTA_PASURUAN_KECAMATAN.map((kec) => (
                      <option key={kec} value={kec}>
                        Kec. {kec}
                      </option>
                    ))}
                    <option value="__LUAR_KOTA__">
                      + Luar Kota Pasuruan (Ketik Manual)...
                    </option>
                  </select>
                )}
                {errors.kecamatan && (
                  <p className="mt-1 text-xs text-rose-600">{errors.kecamatan}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="kelurahan"
                  className="block text-sm font-medium text-slate-800"
                >
                  Kelurahan / Desa <span className="text-rose-600">*</span>
                </label>
                {manualRegionMode ? (
                  <>
                    <input
                      id="kelurahan"
                      type="text"
                      list="luar-kota-kelurahan"
                      value={form.kelurahan}
                      onChange={(e) => {
                        setForm({ ...form, kelurahan: e.target.value });
                        if (errors.kelurahan) setErrors({ ...errors, kelurahan: undefined });
                      }}
                      placeholder="Contoh: Desa Bendungan"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                    <datalist id="luar-kota-kelurahan">
                      {customKelurahanSuggestions.map((kel) => (
                        <option key={kel} value={kel} />
                      ))}
                    </datalist>
                  </>
                ) : (
                  <select
                    id="kelurahan"
                    value={form.kelurahan}
                    disabled={!form.kecamatan}
                    onChange={(e) => {
                      setForm({ ...form, kelurahan: e.target.value });
                      if (errors.kelurahan) setErrors({ ...errors, kelurahan: undefined });
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">
                      {form.kecamatan ? 'Pilih Kelurahan' : 'Pilih kecamatan dahulu'}
                    </option>
                    {kelurahanSuggestions.map((kel) => (
                      <option key={kel} value={kel}>
                        Kel. {kel}
                      </option>
                    ))}
                  </select>
                )}
                {errors.kelurahan && (
                  <p className="mt-1 text-xs text-rose-600">{errors.kelurahan}</p>
                )}
              </div>
            </div>
          </div>

          {/* Asal Sekolah */}
          <div>
            <label
              htmlFor="asalSekolah"
              className="block text-sm font-medium text-slate-800"
            >
              Asal Sekolah <span className="text-rose-600">*</span>
            </label>
            <input
              id="asalSekolah"
              type="text"
              value={form.asalSekolah}
              onChange={(e) => {
                setForm({ ...form, asalSekolah: e.target.value });
                if (errors.asalSekolah) setErrors({ ...errors, asalSekolah: undefined });
              }}
              placeholder="Contoh: SDN Kepel, Lulus SD, Lulus SMP, atau Belum Pernah Sekolah"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PRESET_ASAL_SEKOLAH.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setForm({ ...form, asalSekolah: preset });
                    if (errors.asalSekolah) setErrors({ ...errors, asalSekolah: undefined });
                  }}
                  className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
                >
                  {preset}
                </button>
              ))}
            </div>
            {errors.asalSekolah && (
              <p className="mt-1 text-xs text-rose-600">{errors.asalSekolah}</p>
            )}
          </div>

          {/* Status Aktif, Status ATS & Kesediaan Bersekolah */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-sm font-medium text-slate-800">
                Status Aktif Bersekolah
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => handleStatusChange('Aktif')}
                  className={`cursor-pointer rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    form.statusAktifBersekolah === 'Aktif'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Aktif
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange('Tidak Aktif')}
                  className={`cursor-pointer rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    form.statusAktifBersekolah === 'Tidak Aktif'
                      ? 'bg-white text-rose-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tidak Aktif
                </button>
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-800">
                Status ATS
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => handleStatusAtsChange('ATS')}
                  className={`cursor-pointer rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    form.statusAts === 'ATS'
                      ? 'bg-white text-rose-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ATS
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusAtsChange('Tidak ATS')}
                  className={`cursor-pointer rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    form.statusAts === 'Tidak ATS'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tidak ATS
                </button>
              </div>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800">
              Kesediaan Bersekolah
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 sm:max-w-md">
              <button
                type="button"
                onClick={() => handleKesediaanChange(true)}
                className={`cursor-pointer rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  form.mauBersekolah
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Mau Bersekolah
              </button>
              <button
                type="button"
                onClick={() => handleKesediaanChange(false)}
                className={`cursor-pointer rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  form.tidakMauBersekolah
                    ? 'bg-white text-amber-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tidak Mau Bersekolah
              </button>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Kolom tabel: Mau ({form.mauBersekolah ? 'Ya' : 'Tidak'}) · Tidak Mau (
              {form.tidakMauBersekolah ? 'Ya' : 'Tidak'})
            </p>
          </div>

          {/* Sekolah Tujuan */}
          <div>
            <label
              htmlFor="sekolahTujuan"
              className="block text-sm font-medium text-slate-800"
            >
              Sekolah Tujuan {form.mauBersekolah && <span className="text-rose-600">*</span>}
            </label>
            <input
              id="sekolahTujuan"
              type="text"
              value={form.sekolahTujuan}
              onChange={(e) => {
                setForm({ ...form, sekolahTujuan: e.target.value });
                if (errors.sekolahTujuan)
                  setErrors({ ...errors, sekolahTujuan: undefined });
              }}
              placeholder={
                form.mauBersekolah
                  ? 'Contoh: SMPN 19 Bandung atau PKBM Bina Mandiri (Paket B)'
                  : 'Isi "-" jika siswa belum bersedia melanjutkan sekolah'
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {errors.sekolahTujuan && (
              <p className="mt-1 text-xs text-rose-600">{errors.sekolahTujuan}</p>
            )}
          </div>

          {/* Alasan Siswa */}
          <div>
            <label
              htmlFor="alasanSiswa"
              className="block text-sm font-medium text-slate-800"
            >
              Alasan Siswa <span className="text-rose-600">*</span>
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {PRESET_ALASAN_SISWA.map((alasan) => (
                <button
                  key={alasan}
                  type="button"
                  onClick={() => {
                    setForm({ ...form, alasanSiswa: alasan });
                    if (errors.alasanSiswa)
                      setErrors({ ...errors, alasanSiswa: undefined });
                  }}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors ${
                    form.alasanSiswa === alasan
                      ? 'border-blue-600 bg-blue-50 text-blue-700 font-medium'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {alasan}
                </button>
              ))}
            </div>
            <textarea
              id="alasanSiswa"
              rows={3}
              value={form.alasanSiswa}
              onChange={(e) => {
                setForm({ ...form, alasanSiswa: e.target.value });
                if (errors.alasanSiswa) setErrors({ ...errors, alasanSiswa: undefined });
              }}
              placeholder="Tuliskan keterangan lengkap alasan anak tidak bersekolah..."
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {errors.alasanSiswa && (
              <p className="mt-1 text-xs text-rose-600">{errors.alasanSiswa}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
            >
              {editingRecord ? 'Simpan Perubahan' : 'Simpan Data'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
