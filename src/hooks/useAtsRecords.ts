import { useCallback, useEffect, useMemo, useState } from 'react';
import { KOTA_PASURUAN_WILAYAH } from '../data/kotaPasuruanWilayah';
import { SAMPLE_ATS_RECORDS } from '../data/sampleAtsData';
import {
  AtsFormValues,
  AtsRecord,
  ReportProfile,
  StatusAktifBersekolah,
  StatusAts,
} from '../types/ats';

const STORAGE_KEY = 'pendataan_ats_records_v1';
const INITIALIZED_KEY = 'pendataan_ats_initialized_v1';
const PROFILE_STORAGE_KEY = 'pendataan_ats_profile_v1';

const DEFAULT_PROFILE: ReportProfile = {
  instansi: 'Dinas Pendidikan dan Kebudayaan Kota Pasuruan',
  unitKerja: 'Tim Pendataan ATS Kota Pasuruan',
  namaPetugas: '',
  tahunPendataan: String(new Date().getFullYear()),
};

function loadInitialProfile(): ReportProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ReportProfile>;
      return {
        instansi: parsed.instansi ?? DEFAULT_PROFILE.instansi,
        unitKerja: parsed.unitKerja ?? DEFAULT_PROFILE.unitKerja,
        namaPetugas: parsed.namaPetugas ?? DEFAULT_PROFILE.namaPetugas,
        tahunPendataan: parsed.tahunPendataan ?? DEFAULT_PROFILE.tahunPendataan,
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PROFILE;
}

function ensureRecordShape(rec: Partial<AtsRecord>, index: number): AtsRecord {
  const statusAktif = rec.statusAktifBersekolah === 'Aktif' ? 'Aktif' : 'Tidak Aktif';
  const statusAts =
    rec.statusAts === 'ATS' || rec.statusAts === 'Tidak ATS'
      ? rec.statusAts
      : statusAktif === 'Aktif'
      ? 'Tidak ATS'
      : 'ATS';

  return {
    id: rec.id || `ats-${Date.now()}-${index}`,
    no: index + 1,
    namaSiswa: rec.namaSiswa ?? '',
    kecamatan: rec.kecamatan ?? '',
    kelurahan: rec.kelurahan ?? '',
    asalSekolah: rec.asalSekolah ?? '-',
    sekolahTujuan: rec.sekolahTujuan ?? '-',
    statusAktifBersekolah: statusAktif,
    statusAts,
    mauBersekolah: Boolean(rec.mauBersekolah),
    tidakMauBersekolah: Boolean(rec.tidakMauBersekolah),
    alasanSiswa: rec.alasanSiswa ?? '-',
    createdAt: rec.createdAt || new Date().toISOString(),
    updatedAt: rec.updatedAt || new Date().toISOString(),
  };
}

function normalizeRecords(records: Partial<AtsRecord>[]): AtsRecord[] {
  return records.map((rec, index) => ensureRecordShape(rec, index));
}

function loadInitialRecords(): AtsRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return normalizeRecords(parsed);
      }
    }
    const alreadyInit = localStorage.getItem(INITIALIZED_KEY);
    if (!alreadyInit) {
      localStorage.setItem(INITIALIZED_KEY, 'true');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_ATS_RECORDS));
      return SAMPLE_ATS_RECORDS;
    }
    return [];
  } catch {
    return SAMPLE_ATS_RECORDS;
  }
}

export interface RegionalSummaryRow {
  kecamatan: string;
  kelurahan: string;
  total: number;
  ats: number;
  tidakAts: number;
  aktif: number;
  tidakAktif: number;
  mauBersekolah: number;
  tidakMauBersekolah: number;
}

export interface KecamatanGroupSummary {
  kecamatan: string;
  total: number;
  ats: number;
  tidakAts: number;
  aktif: number;
  tidakAktif: number;
  mauBersekolah: number;
  tidakMauBersekolah: number;
  kelurahanList: RegionalSummaryRow[];
}

export function useAtsRecords() {
  const [records, setRecords] = useState<AtsRecord[]>(() => loadInitialRecords());
  const [profile, setProfile] = useState<ReportProfile>(() => loadInitialProfile());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      localStorage.setItem(INITIALIZED_KEY, 'true');
    } catch {
      // Ignore storage quota errors silently
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [profile]);

  const updateProfile = useCallback((nextProfile: ReportProfile) => {
    setProfile(nextProfile);
  }, []);

  const addRecord = useCallback((values: AtsFormValues): void => {
    const now = new Date().toISOString();
    setRecords((prev) => {
      const nextNo = prev.length > 0 ? Math.max(...prev.map((r) => r.no)) + 1 : 1;
      const newRec: AtsRecord = {
        ...values,
        id: `ats-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        no: nextNo,
        createdAt: now,
        updatedAt: now,
      };
      return [...prev, newRec];
    });
  }, []);

  const updateRecord = useCallback((id: string, values: AtsFormValues) => {
    const now = new Date().toISOString();
    setRecords((prev) =>
      prev.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              ...values,
              updatedAt: now,
            }
          : rec
      )
    );
  }, []);

  const deleteRecord = useCallback((id: string) => {
    setRecords((prev) => normalizeRecords(prev.filter((rec) => rec.id !== id)));
  }, []);

  const bulkUpdateStatus = useCallback(
    (ids: string[], statusAktif: StatusAktifBersekolah, statusAts: StatusAts) => {
      const idSet = new Set(ids);
      const now = new Date().toISOString();
      setRecords((prev) =>
        prev.map((rec) =>
          idSet.has(rec.id)
            ? {
                ...rec,
                statusAktifBersekolah: statusAktif,
                statusAts,
                updatedAt: now,
              }
            : rec
        )
      );
    },
    []
  );

  const bulkDeleteRecords = useCallback((ids: string[]) => {
    const idSet = new Set(ids);
    setRecords((prev) => normalizeRecords(prev.filter((rec) => !idSet.has(rec.id))));
  }, []);

  const importRecords = useCallback((newRecords: AtsRecord[], mode: 'append' | 'replace') => {
    setRecords((prev) => {
      if (mode === 'replace') {
        return normalizeRecords(newRecords);
      }
      return normalizeRecords([...prev, ...newRecords]);
    });
  }, []);

  const clearAllRecords = useCallback(() => {
    setRecords([]);
  }, []);

  const loadSampleRecords = useCallback(() => {
    setRecords(normalizeRecords(SAMPLE_ATS_RECORDS));
  }, []);

  const stats = useMemo(() => {
    const total = records.length;
    const ats = records.filter((r) => r.statusAts === 'ATS').length;
    const tidakAts = total - ats;
    const aktif = records.filter((r) => r.statusAktifBersekolah === 'Aktif').length;
    const tidakAktif = total - aktif;
    const mauBersekolah = records.filter((r) => r.mauBersekolah).length;
    const tidakMauBersekolah = records.filter((r) => r.tidakMauBersekolah).length;
    return {
      total,
      ats,
      tidakAts,
      aktif,
      tidakAktif,
      mauBersekolah,
      tidakMauBersekolah,
    };
  }, [records]);

  const kecamatanOptions = useMemo(() => {
    const set = new Set<string>(Object.keys(KOTA_PASURUAN_WILAYAH));
    records.forEach((r) => {
      if (r.kecamatan.trim()) set.add(r.kecamatan.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
  }, [records]);

  const kelurahanByKecamatan = useMemo(() => {
    const map = new Map<string, Set<string>>();
    Object.entries(KOTA_PASURUAN_WILAYAH).forEach(([kec, kelList]) => {
      map.set(kec, new Set(kelList));
    });
    records.forEach((r) => {
      const kec = r.kecamatan.trim();
      const kel = r.kelurahan.trim();
      if (!kec || !kel) return;
      if (!map.has(kec)) map.set(kec, new Set());
      map.get(kec)!.add(kel);
    });
    const result: Record<string, string[]> = {};
    map.forEach((set, kec) => {
      result[kec] = Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
    });
    return result;
  }, [records]);

  const regionalSummary = useMemo<KecamatanGroupSummary[]>(() => {
    const kecMap = new Map<string, Map<string, RegionalSummaryRow>>();

    // Seed all 4 kecamatan & 34 kelurahan of Kota Pasuruan so the regional recap covers the entire city
    Object.entries(KOTA_PASURUAN_WILAYAH).forEach(([kec, kelList]) => {
      const kelMap = new Map<string, RegionalSummaryRow>();
      kelList.forEach((kel) => {
        kelMap.set(kel, {
          kecamatan: kec,
          kelurahan: kel,
          total: 0,
          ats: 0,
          tidakAts: 0,
          aktif: 0,
          tidakAktif: 0,
          mauBersekolah: 0,
          tidakMauBersekolah: 0,
        });
      });
      kecMap.set(kec, kelMap);
    });

    records.forEach((r) => {
      const kec = r.kecamatan.trim() || 'Tidak Diketahui';
      const kel = r.kelurahan.trim() || 'Tidak Diketahui';
      if (!kecMap.has(kec)) kecMap.set(kec, new Map());
      const kelMap = kecMap.get(kec)!;
      if (!kelMap.has(kel)) {
        kelMap.set(kel, {
          kecamatan: kec,
          kelurahan: kel,
          total: 0,
          ats: 0,
          tidakAts: 0,
          aktif: 0,
          tidakAktif: 0,
          mauBersekolah: 0,
          tidakMauBersekolah: 0,
        });
      }
      const row = kelMap.get(kel)!;
      row.total += 1;
      if (r.statusAts === 'ATS') row.ats += 1;
      else row.tidakAts += 1;
      if (r.statusAktifBersekolah === 'Aktif') row.aktif += 1;
      else row.tidakAktif += 1;
      if (r.mauBersekolah) row.mauBersekolah += 1;
      if (r.tidakMauBersekolah) row.tidakMauBersekolah += 1;
    });

    const groups: KecamatanGroupSummary[] = [];
    kecMap.forEach((kelMap, kec) => {
      const kelurahanList = Array.from(kelMap.values()).sort((a, b) =>
        a.kelurahan.localeCompare(b.kelurahan, 'id')
      );
      const totals = kelurahanList.reduce(
        (acc, item) => ({
          total: acc.total + item.total,
          ats: acc.ats + item.ats,
          tidakAts: acc.tidakAts + item.tidakAts,
          aktif: acc.aktif + item.aktif,
          tidakAktif: acc.tidakAktif + item.tidakAktif,
          mauBersekolah: acc.mauBersekolah + item.mauBersekolah,
          tidakMauBersekolah: acc.tidakMauBersekolah + item.tidakMauBersekolah,
        }),
        {
          total: 0,
          ats: 0,
          tidakAts: 0,
          aktif: 0,
          tidakAktif: 0,
          mauBersekolah: 0,
          tidakMauBersekolah: 0,
        }
      );
      groups.push({
        kecamatan: kec,
        ...totals,
        kelurahanList,
      });
    });

    return groups.sort((a, b) => a.kecamatan.localeCompare(b.kecamatan, 'id'));
  }, [records]);

  return {
    records,
    profile,
    isLoaded,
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
  };
}
