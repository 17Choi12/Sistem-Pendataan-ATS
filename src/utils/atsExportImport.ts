import * as XLSX from 'xlsx';
import { KOTA_PASURUAN_WILAYAH } from '../data/kotaPasuruanWilayah';
import { AtsRecord, ReportProfile, StatusAktifBersekolah, StatusAts } from '../types/ats';

export const CSV_HEADERS = [
  'No',
  'Nama Siswa',
  'Kecamatan',
  'Kelurahan',
  'Asal Sekolah',
  'Sekolah Tujuan',
  'Status Aktif Bersekolah',
  'Status ATS',
  'Mau Bersekolah',
  'Tidak Mau Bersekolah',
  'Alasan Siswa',
] as const;

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadExcelTemplate(filename = 'template-pendataan-ats-pasuruan.xlsx'): void {
  const wb = XLSX.utils.book_new();

  const templateRows: (string | number)[][] = [
    [...CSV_HEADERS],
    [
      1,
      'Contoh: Budi Santoso',
      'Bugul Kidul',
      'Kepel',
      'SDN Kepel',
      'SMPN 5 Pasuruan',
      'Tidak Aktif',
      'ATS',
      'Ya',
      'Tidak',
      'Faktor ekonomi keluarga',
    ],
  ];

  const wsTemplate = XLSX.utils.aoa_to_sheet(templateRows);
  wsTemplate['!cols'] = [
    { wch: 6 },
    { wch: 24 },
    { wch: 16 },
    { wch: 16 },
    { wch: 22 },
    { wch: 24 },
    { wch: 24 },
    { wch: 14 },
    { wch: 16 },
    { wch: 20 },
    { wch: 32 },
  ];
  XLSX.utils.book_append_sheet(wb, wsTemplate, 'Template ATS');

  const guideRows: string[][] = [
    ['PETUNJUK PENGISIAN TEMPLATE PENDATAAN ATS KOTA PASURUAN'],
    [],
    ['Nama Kolom', 'Format / Nilai yang Diizinkan', 'Keterangan'],
    ['No', 'Angka (1, 2, 3, ...)', 'Nomor urut siswa'],
    ['Nama Siswa', 'Teks (Wajib)', 'Nama lengkap anak'],
    ['Kecamatan', 'Teks (Wajib)', 'Kota Pasuruan atau wilayah luar kota'],
    ['Kelurahan', 'Teks (Wajib)', 'Kelurahan/desa domisili siswa'],
    ['Asal Sekolah', 'Teks', 'Nama sekolah, Lulus SD, Lulus SMP, atau Belum Pernah Sekolah'],
    ['Sekolah Tujuan', 'Teks', 'Sekolah/PKBM tujuan, atau "-" jika tidak ada'],
    ['Status Aktif Bersekolah', 'Aktif / Tidak Aktif', 'Status keaktifan sekolah saat pendataan'],
    ['Status ATS', 'ATS / Tidak ATS', 'Klasifikasi Anak Tidak Sekolah'],
    ['Mau Bersekolah', 'Ya / Tidak', 'Kesediaan anak untuk melanjutkan sekolah'],
    ['Tidak Mau Bersekolah', 'Ya / Tidak', 'Kebalikan dari kolom Mau Bersekolah'],
    ['Alasan Siswa', 'Teks', 'Alasan utama siswa tidak bersekolah'],
  ];

  const wsGuide = XLSX.utils.aoa_to_sheet(guideRows);
  wsGuide['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } }];
  wsGuide['!cols'] = [{ wch: 26 }, { wch: 28 }, { wch: 46 }];
  XLSX.utils.book_append_sheet(wb, wsGuide, 'Petunjuk Pengisian');

  const wilayahRows: (string | number)[][] = [
    ['DAFTAR RESMI KECAMATAN & KELURAHAN KOTA PASURUAN'],
    [],
    ['No', 'Kecamatan', 'Kelurahan'],
  ];
  let idx = 1;
  Object.entries(KOTA_PASURUAN_WILAYAH).forEach(([kec, kelList]) => {
    kelList.forEach((kel) => {
      wilayahRows.push([idx++, kec, kel]);
    });
  });

  const wsWilayah = XLSX.utils.aoa_to_sheet(wilayahRows);
  wsWilayah['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } }];
  wsWilayah['!cols'] = [{ wch: 6 }, { wch: 20 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(wb, wsWilayah, 'Referensi Wilayah Pasuruan');

  XLSX.writeFile(wb, filename);
}

export function exportRecordsToExcel(
  records: AtsRecord[],
  filename: string,
  profile?: ReportProfile
): void {
  const wb = XLSX.utils.book_new();
  const exportDate = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date());

  const titleText = profile?.instansi?.trim()
    ? `DAFTAR PENDATAAN ANAK TIDAK SEKOLAH (ATS) — ${profile.instansi.trim().toUpperCase()}`
    : 'DAFTAR PENDATAAN ANAK TIDAK SEKOLAH (ATS)';

  const metaParts = [
    profile?.unitKerja?.trim() ? `Unit: ${profile.unitKerja.trim()}` : null,
    profile?.tahunPendataan?.trim() ? `Tahun: ${profile.tahunPendataan.trim()}` : null,
    profile?.namaPetugas?.trim() ? `Petugas: ${profile.namaPetugas.trim()}` : null,
    `Diekspor: ${exportDate}`,
    `Total: ${records.length} siswa`,
  ].filter(Boolean);

  // Sheet 1: Data Siswa ATS (11 columns including Status ATS, title header & autofilter)
  const dataRows: (string | number)[][] = [
    [titleText],
    [metaParts.join(' · ')],
    [],
    [...CSV_HEADERS],
    ...records.map((rec, index) => [
      rec.no || index + 1,
      rec.namaSiswa,
      rec.kecamatan,
      rec.kelurahan,
      rec.asalSekolah || '-',
      rec.sekolahTujuan || '-',
      rec.statusAktifBersekolah,
      rec.statusAts,
      rec.mauBersekolah ? 'Ya' : 'Tidak',
      rec.tidakMauBersekolah ? 'Ya' : 'Tidak',
      rec.alasanSiswa || '-',
    ]),
  ];

  const wsData = XLSX.utils.aoa_to_sheet(dataRows);
  wsData['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 10 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 10 } },
  ];

  const headerRowIndex = 3;
  const lastRowIndex = Math.max(headerRowIndex, headerRowIndex + records.length);
  wsData['!autofilter'] = {
    ref: `A${headerRowIndex + 1}:K${lastRowIndex + 1}`,
  };

  wsData['!cols'] = CSV_HEADERS.map((header, colIdx) => {
    const maxDataLen = records.reduce((max, rec, idx) => {
      const values = [
        String(rec.no || idx + 1),
        rec.namaSiswa,
        rec.kecamatan,
        rec.kelurahan,
        rec.asalSekolah || '-',
        rec.sekolahTujuan || '-',
        rec.statusAktifBersekolah,
        rec.statusAts,
        rec.mauBersekolah ? 'Ya' : 'Tidak',
        rec.tidakMauBersekolah ? 'Ya' : 'Tidak',
        rec.alasanSiswa || '-',
      ];
      return Math.max(max, values[colIdx].length);
    }, header.length);

    if (colIdx === 0) return { wch: 6 };
    if (colIdx === 10) return { wch: Math.min(48, Math.max(24, maxDataLen + 3)) };
    return { wch: Math.min(34, Math.max(header.length + 3, maxDataLen + 3)) };
  });

  XLSX.utils.book_append_sheet(wb, wsData, 'Data Siswa ATS');

  // Sheet 2: Rekap Wilayah
  const regionMap = new Map<
    string,
    {
      kecamatan: string;
      kelurahan: string;
      total: number;
      ats: number;
      tidakAts: number;
      aktif: number;
      tidakAktif: number;
      mau: number;
      tidakMau: number;
    }
  >();

  records.forEach((rec) => {
    const kec = rec.kecamatan.trim() || 'Tidak Diketahui';
    const kel = rec.kelurahan.trim() || 'Tidak Diketahui';
    const key = `${kec}|||${kel}`;
    if (!regionMap.has(key)) {
      regionMap.set(key, {
        kecamatan: kec,
        kelurahan: kel,
        total: 0,
        ats: 0,
        tidakAts: 0,
        aktif: 0,
        tidakAktif: 0,
        mau: 0,
        tidakMau: 0,
      });
    }
    const row = regionMap.get(key)!;
    row.total += 1;
    if (rec.statusAts === 'ATS') row.ats += 1;
    else row.tidakAts += 1;
    if (rec.statusAktifBersekolah === 'Aktif') row.aktif += 1;
    else row.tidakAktif += 1;
    if (rec.mauBersekolah) row.mau += 1;
    if (rec.tidakMauBersekolah) row.tidakMau += 1;
  });

  const sortedRegions = Array.from(regionMap.values()).sort(
    (a, b) =>
      a.kecamatan.localeCompare(b.kecamatan, 'id') ||
      a.kelurahan.localeCompare(b.kelurahan, 'id')
  );

  const totalAts = records.filter((r) => r.statusAts === 'ATS').length;
  const totalTidakAts = records.length - totalAts;
  const totalAktif = records.filter((r) => r.statusAktifBersekolah === 'Aktif').length;
  const totalTidakAktif = records.length - totalAktif;
  const totalMau = records.filter((r) => r.mauBersekolah).length;
  const totalTidakMau = records.filter((r) => r.tidakMauBersekolah).length;

  const regionRows: (string | number)[][] = [
    ['REKAPITULASI DATA ATS PER KECAMATAN & KELURAHAN'],
    [`Diekspor pada: ${exportDate}`],
    [],
    [
      'Kecamatan',
      'Kelurahan',
      'Total Siswa',
      'ATS',
      'Tidak ATS',
      'Aktif Bersekolah',
      'Tidak Aktif',
      'Mau Bersekolah',
      'Tidak Mau Bersekolah',
    ],
    ...sortedRegions.map((item) => [
      item.kecamatan,
      item.kelurahan,
      item.total,
      item.ats,
      item.tidakAts,
      item.aktif,
      item.tidakAktif,
      item.mau,
      item.tidakMau,
    ]),
    [
      'TOTAL',
      `${sortedRegions.length} kelurahan`,
      records.length,
      totalAts,
      totalTidakAts,
      totalAktif,
      totalTidakAktif,
      totalMau,
      totalTidakMau,
    ],
  ];

  const wsRegion = XLSX.utils.aoa_to_sheet(regionRows);
  wsRegion['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 8 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 8 } },
  ];
  wsRegion['!cols'] = [
    { wch: 22 },
    { wch: 24 },
    { wch: 14 },
    { wch: 12 },
    { wch: 14 },
    { wch: 18 },
    { wch: 14 },
    { wch: 18 },
    { wch: 22 },
  ];
  XLSX.utils.book_append_sheet(wb, wsRegion, 'Rekap Wilayah');

  // Sheet 3: Ringkasan Statistik
  const pct = (part: number) =>
    records.length === 0 ? '0%' : `${Math.round((part / records.length) * 100)}%`;

  const summaryRows: (string | number)[][] = [
    ['RINGKASAN STATISTIK PENDATAAN ATS'],
    [`Diekspor pada: ${exportDate}`],
    [],
    ['Indikator', 'Jumlah (Siswa)', 'Persentase'],
    ['Total Siswa Terdata', records.length, '100%'],
    ['Status ATS', totalAts, pct(totalAts)],
    ['Status Tidak ATS', totalTidakAts, pct(totalTidakAts)],
    ['Status Aktif Bersekolah', totalAktif, pct(totalAktif)],
    ['Status Tidak Aktif Bersekolah', totalTidakAktif, pct(totalTidakAktif)],
    ['Mau Bersekolah', totalMau, pct(totalMau)],
    ['Tidak Mau Bersekolah', totalTidakMau, pct(totalTidakMau)],
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 2 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 2 } },
  ];
  wsSummary['!cols'] = [{ wch: 32 }, { wch: 16 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan');

  XLSX.writeFile(wb, filename);
}

export function exportRecordsToCsv(records: AtsRecord[], filename: string): void {
  const headerLine = CSV_HEADERS.map(escapeCsvCell).join(',');
  const rows = records.map((rec, index) =>
    [
      rec.no || index + 1,
      rec.namaSiswa,
      rec.kecamatan,
      rec.kelurahan,
      rec.asalSekolah || '-',
      rec.sekolahTujuan || '-',
      rec.statusAktifBersekolah,
      rec.statusAts,
      rec.mauBersekolah ? 'Ya' : 'Tidak',
      rec.tidakMauBersekolah ? 'Ya' : 'Tidak',
      rec.alasanSiswa || '-',
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csvContent = '\uFEFF' + [headerLine, ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportRecordsToJson(records: AtsRecord[], filename: string): void {
  const payload = JSON.stringify(records, null, 2);
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        current += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === delimiter) {
      cells.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

function isTruthyLabel(val: string | undefined): boolean {
  if (!val) return false;
  const normalized = val.trim().toLowerCase();
  return ['ya', 'yes', 'true', '1', '✓', 'v', 'mau'].includes(normalized);
}

function parseStatusAktif(val: string | undefined): StatusAktifBersekolah {
  if (!val) return 'Tidak Aktif';
  const normalized = val.trim().toLowerCase();
  if (normalized === 'aktif' || normalized === 'ya' || normalized === 'aktif bersekolah') {
    return 'Aktif';
  }
  return 'Tidak Aktif';
}

function parseStatusAts(
  val: string | undefined,
  statusAktif: StatusAktifBersekolah
): StatusAts {
  if (val) {
    const normalized = val.trim().toLowerCase();
    if (normalized === 'tidak ats' || normalized === 'bukan ats' || normalized === 'non ats') {
      return 'Tidak ATS';
    }
    if (normalized === 'ats') {
      return 'ATS';
    }
  }
  return statusAktif === 'Aktif' ? 'Tidak ATS' : 'ATS';
}

function rowsToRecords(
  headerCells: string[],
  dataRows: string[][],
  startingNo: number
): AtsRecord[] {
  const headers = headerCells.map((h) => String(h ?? '').trim().toLowerCase());
  const findCol = (keywords: string[], fallbackIdx: number): number => {
    const idx = headers.findIndex((h) => keywords.some((kw) => h.includes(kw)));
    return idx >= 0 ? idx : fallbackIdx;
  };
  const findOptionalCol = (keywords: string[]): number => {
    return headers.findIndex((h) => keywords.some((kw) => h.includes(kw)));
  };

  const colNo = findCol(['no'], 0);
  const colNama = findCol(['nama'], 1);
  const colKec = findCol(['kecamatan'], 2);
  const colKel = findCol(['kelurahan', 'desa'], 3);
  const colAsal = findCol(['asal'], 4);
  const colTujuan = findCol(['tujuan'], 5);
  const colStatus = findCol(['status aktif', 'aktif bersekolah'], 6);
  const colStatusAts = findOptionalCol(['status ats']);
  const colMau = findCol(['mau bersekolah', 'mau'], colStatusAts >= 0 ? 8 : 7);
  const colTidakMau = findCol(['tidak mau'], colStatusAts >= 0 ? 9 : 8);
  const colAlasan = findCol(['alasan'], colStatusAts >= 0 ? 10 : 9);

  const now = new Date().toISOString();
  const parsed: AtsRecord[] = [];

  for (let i = 0; i < dataRows.length; i += 1) {
    const cells = dataRows[i];
    const namaSiswa = String(cells[colNama] ?? '').trim();
    if (!namaSiswa) continue;

    const rawNo = Number.parseInt(String(cells[colNo] ?? ''), 10);
    const statusAktif = parseStatusAktif(String(cells[colStatus] ?? ''));
    const statusAts = parseStatusAts(
      colStatusAts >= 0 ? String(cells[colStatusAts] ?? '') : undefined,
      statusAktif
    );
    const mau = isTruthyLabel(String(cells[colMau] ?? ''));
    const tidakMauRaw = isTruthyLabel(String(cells[colTidakMau] ?? ''));
    const tidakMau = mau ? false : tidakMauRaw || !mau;

    parsed.push({
      id: `ats-imp-${Date.now()}-${i}`,
      no: Number.isFinite(rawNo) && rawNo > 0 ? rawNo : startingNo + parsed.length,
      namaSiswa,
      kecamatan: String(cells[colKec] ?? '').trim() || 'Belum Diisi',
      kelurahan: String(cells[colKel] ?? '').trim() || 'Belum Diisi',
      asalSekolah: String(cells[colAsal] ?? '').trim() || '-',
      sekolahTujuan: String(cells[colTujuan] ?? '').trim() || '-',
      statusAktifBersekolah: statusAktif,
      statusAts,
      mauBersekolah: mau,
      tidakMauBersekolah: tidakMau,
      alasanSiswa: String(cells[colAlasan] ?? '').trim() || '-',
      createdAt: now,
      updatedAt: now,
    });
  }

  if (parsed.length === 0) {
    throw new Error('Tidak ditemukan data siswa yang valid di dalam file.');
  }

  return parsed;
}

export function parseExcelToRecords(
  arrayBuffer: ArrayBuffer,
  startingNo: number
): AtsRecord[] {
  const wb = XLSX.read(arrayBuffer, { type: 'array' });
  const firstSheetName = wb.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('File Excel tidak memiliki lembar kerja (sheet).');
  }

  const ws = wb.Sheets[firstSheetName];
  const aoa = XLSX.utils.sheet_to_json<(string | number | boolean | null)[]>(ws, {
    header: 1,
    defval: '',
  });

  if (aoa.length < 2) {
    throw new Error('Lembar kerja Excel kosong atau tidak memiliki baris data.');
  }

  let headerRowIdx = aoa.findIndex((row) => {
    const joined = row.map((c) => String(c ?? '').toLowerCase()).join(' ');
    return joined.includes('nama') && (joined.includes('kecamatan') || joined.includes('alasan'));
  });

  if (headerRowIdx < 0) {
    headerRowIdx = 0;
  }

  const headerCells = aoa[headerRowIdx].map((c) => String(c ?? '').trim());
  const dataRows = aoa
    .slice(headerRowIdx + 1)
    .map((row) => row.map((c) => String(c ?? '').trim()))
    .filter((row) => row.some((cell) => cell.length > 0));

  return rowsToRecords(headerCells, dataRows, startingNo);
}

export function parseCsvToRecords(csvText: string, startingNo: number): AtsRecord[] {
  const cleanText = csvText.replace(/^\uFEFF/, '');
  const lines = cleanText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    throw new Error('File CSV harus memiliki baris header dan minimal 1 baris data.');
  }

  const firstLine = lines[0];
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const delimiter = semicolonCount > commaCount ? ';' : ',';

  const headerCells = parseCsvLine(firstLine, delimiter);
  const dataRows = lines.slice(1).map((line) => parseCsvLine(line, delimiter));

  return rowsToRecords(headerCells, dataRows, startingNo);
}
