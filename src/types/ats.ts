export type StatusAktifBersekolah = 'Aktif' | 'Tidak Aktif';
export type StatusAts = 'ATS' | 'Tidak ATS';

export interface AtsRecord {
  id: string;
  no: number;
  namaSiswa: string;
  kecamatan: string;
  kelurahan: string;
  asalSekolah: string;
  sekolahTujuan: string;
  statusAktifBersekolah: StatusAktifBersekolah;
  statusAts: StatusAts;
  mauBersekolah: boolean;
  tidakMauBersekolah: boolean;
  alasanSiswa: string;
  createdAt: string;
  updatedAt: string;
}

export type AtsFormValues = Omit<AtsRecord, 'id' | 'no' | 'createdAt' | 'updatedAt'>;

export type ActiveTab = 'data' | 'ringkasan' | 'wilayah' | 'ekspor';

export type StatusFilter =
  | 'semua'
  | 'ats'
  | 'tidak_ats'
  | 'aktif'
  | 'tidak_aktif'
  | 'mau'
  | 'tidak_mau';

export type SortField =
  | 'no'
  | 'namaSiswa'
  | 'kecamatan'
  | 'kelurahan'
  | 'statusAktifBersekolah'
  | 'statusAts';

export type SortDirection = 'asc' | 'desc';

export interface ReportProfile {
  instansi: string;
  unitKerja: string;
  namaPetugas: string;
  tahunPendataan: string;
}

export const PRESET_ALASAN_SISWA: readonly string[] = [
  'Faktor ekonomi keluarga',
  'Membantu orang tua bekerja',
  'Jarak sekolah terlalu jauh',
  'Kurang minat belajar',
  'Kendala kesehatan atau disabilitas',
  'Sudah bekerja penuh waktu',
  'Menikah di usia dini',
  'Kendala administrasi kependudukan',
  'Lainnya',
] as const;

export const PRESET_ASAL_SEKOLAH: readonly string[] = [
  'Belum Pernah Sekolah',
  'Lulus SD',
  'Lulus SMP',
  'Putus SD / MI',
  'Putus SMP / MTs',
  'Putus SMA / SMK / MA',
] as const;
