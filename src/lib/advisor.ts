import { isRainyCategory } from './weatherApi';
import type {
  ActivityCardAdvice,
  CalibratedWeatherState,
  ChecklistItem,
  CurrentWeather,
  DailyPoint,
  HourlyPoint,
  OutfitAdvice,
  PlanAdvice,
  PlanQuery,
  QuickWindowAdvice,
  ShiftOption
} from './types';

function isHourWet(h: HourlyPoint): boolean {
  return h.rainProb >= 50 || h.rainMm >= 0.4 || isRainyCategory(h.category);
}

function isHourHeavyRain(h: HourlyPoint): boolean {
  return h.rainProb >= 70 || h.rainMm >= 1.5 || h.category === 'rain' || h.category === 'storm';
}

export function computeQuickWindow(
  hourly: HourlyPoint[],
  reality?: CalibratedWeatherState | null
): QuickWindowAdvice {
  const next12 = hourly.slice(0, 12);
  if (next12.length === 0) {
    return {
      status: 'safe',
      badgeLabel: 'Data Minimal',
      headline: 'Pantau langit sebelum melangkah ya',
      subtext: 'Belum ada data jam-an yang cukup untuk menghitung jendela keluar.',
      leaveBefore: null,
      waitUntil: null,
      ifHappens: 'Siapkan payung lipat di tas supaya tetap tenang.',
      ifNotHappens: 'Kalau cerah, kamu bebas beraktivitas dengan nyaman.',
      ifShifted: 'Cek ulang 30 menit lagi lewat tombol kondisi nyata.'
    };
  }

  const firstWetIdx = next12.findIndex(isHourWet);
  const firstDryAfterWetIdx =
    firstWetIdx >= 0
      ? next12.findIndex((h, idx) => idx > firstWetIdx && !isHourWet(h))
      : -1;
  const maxUvNext6 = Math.max(...next12.slice(0, 6).map((h) => h.uvIndex));
  const peakTempNext6 = Math.max(...next12.slice(0, 6).map((h) => h.apparentTemp));

  if (reality?.bonusWindowActive && firstWetIdx >= 1) {
    const wetHour = next12[firstWetIdx];
    const clearHour = firstDryAfterWetIdx >= 0 ? next12[firstDryAfterWetIdx] : null;
    return {
      status: 'go-before',
      badgeLabel: 'Jendela Bonus Aktif',
      headline: `Langit masih nahan! Pergi sebelum ${wetHour.hourLabel}`,
      subtext:
        'Berdasarkan laporanmu hujan telat turun, jadi ada waktu bonus 45-60 menit untuk berangkat lebih awal.',
      leaveBefore: {
        timeLabel: wetHour.hourLabel,
        durationText: '45-60 menit aman',
        detail: `Berangkat sekarang sebelum potensi hujan susulan sekitar ${wetHour.hourLabel}.`
      },
      waitUntil: clearHour
        ? {
            timeLabel: clearHour.hourLabel,
            detail: `Kalau belum sempat sekarang, tunggu reda sekitar ${clearHour.hourLabel}.`
          }
        : null,
      ifHappens:
        'Kalau hujan beneran nyusul lebih cepat, bawa jas hujan setelan atau payung lipat di tas.',
      ifNotHappens:
        'Kalau ternyata batal total, kamu sudah duluan sampai tujuan tanpa macet hujan.',
      ifShifted:
        'Hujan yang telat turun kadang datang lebih singkat atau malah bergeser sore; pantau awan gelap di arah barat/Semeru.'
    };
  }

  // Case 1: Dry for next 12 hours
  if (firstWetIdx === -1) {
    if (maxUvNext6 >= 7 || peakTempNext6 >= 34) {
      return {
        status: 'hot-uv',
        badgeLabel: 'Kering & Terik',
        headline: 'Bebas hujan 12 jam, tapi matahari lagi terik',
        subtext: `Suhu terasa bisa tembus ${peakTempNext6}°C dengan UV ${maxUvNext6.toFixed(
          0
        )}. Aman pergi kapan saja, utamakan pagi atau sore biar adem.`,
        leaveBefore: {
          timeLabel: next12[0].hourLabel,
          durationText: 'Aman 12 jam',
          detail: 'Jalan pagi atau tunggu lewat jam 15:30 agar tidak terlalu menyengat.'
        },
        waitUntil: null,
        ifHappens:
          'Kalau gerimis lokal tiba-tiba mampir meski peluang kecil, berteduh 15 menit biasanya cepat lewat.',
        ifNotHappens:
          'Cuaca kering sempurna buat urusan luar, jemur cucian, atau nongkrong sore.',
        ifShifted:
          'Angin lembap bisa bikin suhu terasa lebih gerah di siang hari; bawa air minum dan pakai sunscreen.'
      };
    }

    return {
      status: 'safe',
      badgeLabel: 'Aman Pergi',
      headline: 'Langit bersahabat untuk pergi sekarang',
      subtext: `Tidak ada tanda hujan berarti dalam 12 jam ke depan di ${next12
        .slice(0, 4)
        .map((h) => h.hourLabel)
        .join(', ')}.`,
      leaveBefore: {
        timeLabel: 'Bebas kapan saja',
        durationText: '12 jam kering',
        detail: 'Sangat nyaman buat naik motor, jalan santai, maupun hangout.'
      },
      waitUntil: null,
      ifHappens:
        'Kalau mendadak gerimis tipis tak terduga, selipkan payung lipat mini agar rambut & outfit tetap aman.',
      ifNotHappens:
        'Rencana berjalan mulus tanpa gangguan hujan — cocok juga buat rute outdoor.',
      ifShifted:
        'Kalau angin berubah lebih sejuk dan mendung menebal cepat, tap tombol cek kondisi nyata di bawah.'
    };
  }

  // Case 2: Currently dry, rain coming soon (index >= 1)
  if (firstWetIdx >= 1) {
    const wetStart = next12[firstWetIdx];
    const hoursLeft = firstWetIdx;
    const clearHour = firstDryAfterWetIdx >= 0 ? next12[firstDryAfterWetIdx] : null;
    const rainLabel = isHourHeavyRain(wetStart) ? 'hujan cukup deras' : 'gerimis/hujan';

    return {
      status: 'go-before',
      badgeLabel: 'Berangkat Lebih Awal',
      headline: `Pergi sebelum ${wetStart.hourLabel} (${hoursLeft} jam lagi ${rainLabel})`,
      subtext: clearHour
        ? `Masih ada ruang aman sebelum ${wetStart.hourLabel}. Kalau terlewat, tunggu reda sekitar ${clearHour.hourLabel}.`
        : `Peluang hujan naik ke ${wetStart.rainProb}% mulai ${wetStart.hourLabel}. Sebaiknya berangkat sekarang atau pakai transportasi tertutup.`,
      leaveBefore: {
        timeLabel: wetStart.hourLabel,
        durationText: `${hoursLeft} jam aman`,
        detail: `Berangkat sekarang biar sampai tujuan sebelum ${rainLabel} turun jam ${wetStart.hourLabel}.`
      },
      waitUntil: clearHour
        ? {
            timeLabel: clearHour.hourLabel,
            detail: `Jika ingin tunggu hujan lewat, perkiraan reda sekitar pukul ${clearHour.hourLabel}.`
          }
        : null,
      ifHappens: `Kalau jam ${wetStart.hourLabel} beneran hujan, siapkan jas hujan (pengendara motor) dan pilih tujuan dengan parkiran beratap.`,
      ifNotHappens: `Kalau ternyata meleset dan tetap kering setelah ${wetStart.hourLabel}, perjalananmu tetap aman dan bisa lanjut agenda outdoor.`,
      ifShifted: `Hujan bisa maju 1 jam (sekitar ${
        next12[Math.max(0, firstWetIdx - 1)].hourLabel
      }) atau telat 1 jam — bawa perlengkapan hujan di bagasi/tas sejak awal.`
    };
  }

  // Case 3: Currently wet (firstWetIdx === 0)
  if (firstDryAfterWetIdx > 0) {
    const clearHour = next12[firstDryAfterWetIdx];
    return {
      status: 'wait-after',
      badgeLabel: 'Tunggu Reda Dulu',
      headline: `Sebaiknya tunggu sampai ${clearHour.hourLabel}`,
      subtext: `Saat ini peluang hujan ${next12[0].rainProb}%. Perkiraan mulai reda dan lebih nyaman keluar sekitar pukul ${clearHour.hourLabel}.`,
      leaveBefore: null,
      waitUntil: {
        timeLabel: clearHour.hourLabel,
        detail: `Tunggu sekitar ${firstDryAfterWetIdx} jam lagi hingga hujan mereda.`
      },
      ifHappens:
        'Kalau hujan beneran awet sampai mendekati jam pergi, geser jadwal ke sesudah reda atau pilih ojol/mobil/tempat indoor.',
      ifNotHappens:
        'Kalau ternyata di tempatmu sudah terang atau cuma gerimis lewat, kamu bisa langsung jalan — laporkan di kartu Kondisi Nyata biar saran langsung terupdate.',
      ifShifted:
        'Kalau hujan datang lebih cepat, biasanya juga selesai lebih cepat; pantau jalan yang masih licin sehabis hujan.'
    };
  }

  // Case 4: Rainy across the next 12 hours
  return {
    status: 'rain-long',
    badgeLabel: 'Siaga Hujan Panjang',
    headline: 'Peluang hujan bertahan cukup lama hari ini',
    subtext:
      'Beberapa jam ke depan didominasi awan basah. Siapkan rencana indoor dan perlindungan penuh kalau wajib keluar.',
    leaveBefore: null,
    waitUntil: {
      timeLabel: 'Cari jeda gerimis ringan',
      detail: 'Pilih jam dengan curah hujan paling kecil atau pakai kendaraan tertutup.'
    },
    ifHappens:
      'Kalau hujan beneran deras terus, utamakan rute bebas genangan, jas hujan setelan, dan alas kaki anti-selip.',
    ifNotHappens:
      'Kalau ternyata cuma mendung adem dan hujan tidak jadi turun, manfaatkan untuk agenda dekat tanpa berlama-lama di luar.',
    ifShifted:
      'Di area kaki gunung seperti Lumajang & Malang, hujan sering datang bergelombang — manfaatkan jeda antar gelombang bila mendesak.'
  };
}

function scoreWindow(
  slice: HourlyPoint[],
  transport: PlanQuery['transport'],
  activity: PlanQuery['activity']
): {
  score: number;
  maxRainProb: number;
  peakTemp: number;
  maxUv: number;
  maxWind: number;
} {
  if (slice.length === 0) {
    return { score: 65, maxRainProb: 20, peakTemp: 29, maxUv: 3, maxWind: 10 };
  }

  const maxRainProb = Math.max(...slice.map((h) => h.rainProb));
  const totalRainMm = slice.reduce((acc, h) => acc + h.rainMm, 0);
  const peakTemp = Math.max(...slice.map((h) => h.apparentTemp));
  const maxUv = Math.max(...slice.map((h) => h.uvIndex));
  const maxWind = Math.max(...slice.map((h) => h.windKmh));

  let score = 96;

  // Rain penalty scaled by transport & activity
  const transportMult = transport === 'motor' ? 1.15 : transport === 'jalan' ? 1.05 : 0.45;
  const activityMult = activity === 'olahraga' ? 1.15 : activity === 'nongkrong' ? 0.9 : 0.85;

  if (maxRainProb >= 25) {
    score -= ((maxRainProb - 20) * 0.72) * transportMult * activityMult;
  }
  if (totalRainMm > 0.5) {
    score -= Math.min(22, totalRainMm * 4 * transportMult);
  }

  // Heat / UV penalty
  if (peakTemp >= 34 && transport !== 'mobil') {
    score -= (peakTemp - 33) * 3.5;
  }
  if (maxUv >= 8 && activity === 'olahraga') {
    score -= 10;
  }

  // Strong wind penalty for motor
  if (maxWind >= 24 && transport === 'motor') {
    score -= (maxWind - 22) * 1.2;
  }

  return {
    score: Math.max(12, Math.min(98, Math.round(score))),
    maxRainProb,
    peakTemp,
    maxUv,
    maxWind
  };
}

export function computePlanAdvice(
  hourly: HourlyPoint[],
  query: PlanQuery
): PlanAdvice {
  const safeOffset = Math.max(0, Math.min(query.startHourOffset, Math.max(0, hourly.length - 1)));
  const endIdx = Math.min(hourly.length, safeOffset + query.durationHours);
  const slice = hourly.slice(safeOffset, endIdx);
  const startHour = hourly[safeOffset] ?? hourly[0];
  const endHour = hourly[Math.min(hourly.length - 1, endIdx)] ?? startHour;

  const stats = scoreWindow(slice, query.transport, query.activity);
  const windowLabel = startHour
    ? `${startHour.hourLabel} - ${endHour ? endHour.hourLabel : startHour.hourLabel}`
    : '-';

  // Search earlier (up to -4h) and later (up to +5h) for significantly better options
  let earlierOption: ShiftOption | null = null;
  for (let delta = -1; delta >= -4; delta--) {
    const candIdx = safeOffset + delta;
    if (candIdx < 0) break;
    const candSlice = hourly.slice(candIdx, Math.min(hourly.length, candIdx + query.durationHours));
    const candStats = scoreWindow(candSlice, query.transport, query.activity);
    if (candStats.score >= stats.score + 10) {
      if (!earlierOption || candStats.score > earlierOption.score) {
        earlierOption = {
          offset: candIdx,
          timeLabel: hourly[candIdx].hourLabel,
          score: candStats.score,
          reason: `Peluang hujan turun ke ${candStats.maxRainProb}%`
        };
      }
    }
  }

  let laterOption: ShiftOption | null = null;
  for (let delta = 1; delta <= 5; delta++) {
    const candIdx = safeOffset + delta;
    if (candIdx >= hourly.length - 1) break;
    const candSlice = hourly.slice(candIdx, Math.min(hourly.length, candIdx + query.durationHours));
    const candStats = scoreWindow(candSlice, query.transport, query.activity);
    if (candStats.score >= stats.score + 10) {
      if (!laterOption || candStats.score > laterOption.score) {
        laterOption = {
          offset: candIdx,
          timeLabel: hourly[candIdx].hourLabel,
          score: candStats.score,
          reason: `Lebih lega (${candStats.maxRainProb}% peluang hujan)`
        };
      }
    }
  }

  let verdictTitle = 'Waktu Sangat Nyaman';
  let verdictTone: PlanAdvice['verdictTone'] = 'safe';
  let summary = `Jendela ${windowLabel} punya peluang hujan rendah (${stats.maxRainProb}%), cocok untuk agendamu.`;

  if (stats.score < 48) {
    verdictTitle = 'Risiko Hujan Tinggi';
    verdictTone = 'rain';
    summary = `Ada peluang hujan hingga ${stats.maxRainProb}% di rentang ${windowLabel}. Pertimbangkan opsi geser waktu atau siapkan Plan A anti-basah.`;
  } else if (stats.score < 74) {
    verdictTitle = 'Perlu Jaga-Jaga';
    verdictTone = 'caution';
    summary =
      stats.maxRainProb >= 45
        ? `Langit berpotensi gerimis/hujan (${stats.maxRainProb}%) di jam ${windowLabel}. Masih bisa jalan asal sedia perlengkapan.`
        : `Hampir bebas hujan, tapi suhu terasa mencapai ${stats.peakTemp}°C dengan UV ${stats.maxUv.toFixed(
            0
          )}.`;
  }

  const transportKit =
    query.transport === 'motor'
      ? 'jas hujan setelan (bukan ponco), pelindung sepatu, dan lap microfiber buat visor helm'
      : query.transport === 'jalan'
        ? 'payung lipat ringkas dan tas tahan cipratan air'
        : 'payung kecil untuk pindah dari parkiran ke pintu masuk';

  const activityBackup =
    query.activity === 'nongkrong'
      ? 'pilih kafe/tempat dengan area indoor ber-AC yang tetap estetik jika hujan turun'
      : query.activity === 'olahraga'
        ? 'ganti ke workout indoor / stretching di rumah kalau hujan mengguyur'
        : 'berangkat 15 menit lebih cepat agar tidak kejebak macet basah';

  const planIfHappens = `Jika cuaca hujan/ekstrem beneran terjadi di ${windowLabel}: bawa ${transportKit}, lalu ${activityBackup}.`;

  const planIfNotHappens =
    stats.maxRainProb >= 40
      ? `Jika ramalan hujan ternyata batal / tetap cerah: kamu tetap aman beraktivitas, nikmati suasana lebih adem berawan — tetap bawa perlengkapan ringkas di tas.`
      : `Jika kondisi beneran bersahabat seperti perkiraan: jalan sesuai jadwal utama, cukup jaga hidrasi dan pakai sunscreen jika keluar siang.`;

  const planIfShifted =
    earlierOption || laterOption
      ? `Jika hujan datang lebih cepat atau telat turun: ${
          earlierOption ? `opsi maju ke ${earlierOption.timeLabel} jauh lebih aman` : ''
        }${earlierOption && laterOption ? ', atau ' : ''}${
          laterOption ? `geser mundur ke ${laterOption.timeLabel} sesudah reda` : ''
        }.`
      : 'Jika hujan datang lebih cepat atau telat turun, beri jeda fleksibel +-45 menit dari jam berangkatmu.';

  return {
    score: stats.score,
    verdictTitle,
    verdictTone,
    summary,
    windowLabel,
    maxRainProb: stats.maxRainProb,
    peakTemp: stats.peakTemp,
    maxUv: stats.maxUv,
    maxWind: stats.maxWind,
    earlierOption,
    laterOption,
    planIfHappens,
    planIfNotHappens,
    planIfShifted
  };
}

export function computeOutfitAndActivities(
  current: CurrentWeather,
  hourly: HourlyPoint[],
  daily: DailyPoint[]
): { outfit: OutfitAdvice; activities: ActivityCardAdvice[] } {
  const next8 = hourly.slice(0, 8);
  const next12 = hourly.slice(0, 12);
  const maxRain8 = Math.max(current.rainProb, ...next8.map((h) => h.rainProb));
  const maxUvToday = Math.max(current.uvIndex, daily[0]?.uvMax ?? 0, ...next8.map((h) => h.uvIndex));
  const minTemp = Math.min(current.temp, ...next8.map((h) => h.temp));
  const maxApparent = Math.max(current.apparentTemp, ...next8.map((h) => h.apparentTemp));

  const isCool = minTemp <= 22;
  const isHot = maxApparent >= 32;
  const isWetRisk = maxRain8 >= 45;

  const topLayer = isCool
    ? 'Atasan nyaman + kardigan rajut atau jaket tipis (udara sejuk terutama pagi/malam).'
    : isWetRisk
      ? 'Pilih atasan katun ringan yang cepat kering + outer tahan gerimis atau cardigan.'
      : isHot
        ? 'Bahan adem seperti linen, katun tipis, atau warna pastel cerah biar tidak gerah.'
        : 'Outfit kasual ringan + outer tipis untuk ruang ber-AC atau angin sore.';

  const footwear = isWetRisk
    ? 'Sepatu waterproof, jelly/clog, atau sneakers gelap anti-becek (hindari suede atau kain putih).'
    : 'Sneakers kasual, flat shoes, atau sandal nyaman sesuai tujuanmu.';

  const uvBadge =
    maxUvToday >= 8
      ? `UV Tinggi (${maxUvToday.toFixed(0)}) - Wajib SPF 50+`
      : maxUvToday >= 5
        ? `UV Sedang (${maxUvToday.toFixed(0)}) - Pakai SPF 30-50`
        : `UV Rendah (${maxUvToday.toFixed(0)}) - Tetap SPF 30`;

  const skincareTip =
    maxUvToday >= 6
      ? 'Pakai sunscreen SPF 50 PA++++ sebelum keluar & reapply tiap 2-3 jam. Bawa lip balm SPF dan kertas minyak.'
      : isWetRisk
        ? 'Kelembapan tinggi! Pakai sunscreen ringan matte/gel dan bawa tisu atau setting powder agar wajah tetap fresh.'
        : 'Cuaca cukup bersahabat; pakai pelembap ringan + sunscreen harian sudah cukup nyaman.';

  const checklist: ChecklistItem[] = [];
  if (maxRain8 >= 55) {
    checklist.push({
      id: 'raincoat',
      label: 'Jas hujan setelan / poncho lipat',
      reason: `Peluang hujan ${maxRain8}% dalam 8 jam ke depan`,
      priority: 'wajib',
      icon: 'raincoat'
    });
    checklist.push({
      id: 'umbrella',
      label: 'Payung lipat mini anti-angin',
      reason: 'Praktis saat turun dari kendaraan atau jalan kaki',
      priority: 'wajib',
      icon: 'umbrella'
    });
    checklist.push({
      id: 'sandals',
      label: 'Sandal cadangan / plastik sepatu',
      reason: 'Menjaga sepatu utama tetap bersih kalau becek',
      priority: 'jaga-jaga',
      icon: 'sandals'
    });
  } else if (maxRain8 >= 30) {
    checklist.push({
      id: 'umbrella',
      label: 'Payung lipat mini di tas',
      reason: `Peluang hujan ${maxRain8}% - aman buat jaga-jaga kalau meleset`,
      priority: 'jaga-jaga',
      icon: 'umbrella'
    });
  }

  if (maxUvToday >= 5) {
    checklist.push({
      id: 'sunscreen',
      label: maxUvToday >= 8 ? 'Sunscreen SPF 50+ travel size' : 'Sunscreen SPF 30/50',
      reason: `Indeks UV puncak hari ini ${maxUvToday.toFixed(1)}`,
      priority: maxUvToday >= 7 ? 'wajib' : 'jaga-jaga',
      icon: 'sunscreen'
    });
  }

  if (isHot || maxApparent >= 30) {
    checklist.push({
      id: 'water',
      label: 'Tumbler air minum dingin',
      reason: `Suhu terasa bisa mencapai ${maxApparent}°C`,
      priority: 'wajib',
      icon: 'water'
    });
  }

  if (isCool || maxRain8 >= 50) {
    checklist.push({
      id: 'jacket',
      label: 'Jaket tipis / cardigan hangat',
      reason: isCool ? `Udara sejuk hingga ${minTemp}°C` : 'Melindungi dari angin dingin saat hujan',
      priority: 'jaga-jaga',
      icon: 'jacket'
    });
  }

  checklist.push({
    id: 'tissue',
    label: 'Tisu basah & tisu kering',
    reason: 'Selalu berguna untuk keringat, gerimis, atau bersihin jok motor',
    priority: 'jaga-jaga',
    icon: 'tissue'
  });

  // 4 Daily Activities
  const dryMorningSlots = next12.filter((h) => !isHourWet(h) && h.hour >= 7 && h.hour <= 15);
  const firstWetIdx = next12.findIndex(isHourWet);
  const jemurStatus: ActivityCardAdvice =
    dryMorningSlots.length >= 4 && (firstWetIdx === -1 || firstWetIdx >= 4)
      ? {
          id: 'jemur',
          title: 'Jemur Pakaian',
          statusLabel: 'Cepat Kering',
          tone: 'safe',
          bestWindow: `${dryMorningSlots[0].hourLabel} - ${
            dryMorningSlots[dryMorningSlots.length - 1].hourLabel
          }`,
          recommendation:
            firstWetIdx > 0
              ? `Jemur sekarang dan angkat sebelum ${next12[firstWetIdx].hourLabel} agar aman.`
              : 'Matahari dan angin cukup mendukung jemuran kering tuntas.',
          planB: 'Kalau langit mendadak gelap, tarik ke teras beratap dengan kipas angin.'
        }
      : {
          id: 'jemur',
          title: 'Jemur Pakaian',
          statusLabel: 'Rawan Lembap',
          tone: 'caution',
          bestWindow: dryMorningSlots[0] ? `Mulai ${dryMorningSlots[0].hourLabel}` : 'Area Teras',
          recommendation:
            'Peluang hujan muncul cukup dekat. Jemur di area berkanopi supaya tidak kehujanan mendadak.',
          planB: 'Putar pengering mesin lebih lama atau gantung dengan jarak longgar di dalam ruangan.'
        };

  const motorMaxWind = Math.max(current.windKmh, ...next8.map((h) => h.windKmh));
  const motorAdvice: ActivityCardAdvice =
    maxRain8 >= 60
      ? {
          id: 'motor',
          title: 'Naik Motor',
          statusLabel: 'Siaga Hujan',
          tone: 'rain',
          bestWindow: firstWetIdx > 0 ? `Sebelum ${next12[firstWetIdx].hourLabel}` : 'Tunda jika bisa',
          recommendation: `Peluang hujan ${maxRain8}% (angin ${motorMaxWind} km/j). Pakai jas hujan setelan & cek rem serta visor helm.`,
          planB: 'Jika ternyata cerah di rute tujuan, jas hujan tetap aman tersimpan di jok.'
        }
      : {
          id: 'motor',
          title: 'Naik Motor',
          statusLabel: maxRain8 >= 35 ? 'Bawa Jas Hujan' : 'Lancar & Nyaman',
          tone: maxRain8 >= 35 ? 'caution' : 'safe',
          bestWindow: 'Sepanjang jam kering',
          recommendation:
            maxRain8 >= 35
              ? 'Cuaca masih oke, tapi tetap taruh jas hujan di bagasi motor.'
              : `Angin bersahabat (${motorMaxWind} km/j) dan jarak pandang jelas.`,
          planB: 'Jika gerimis menyapa di tengah jalan, menepi sebentar untuk pakai pelindung sepatu.'
        };

  const soreDry = next12.filter((h) => !isHourWet(h) && h.hour >= 15 && h.hour <= 18);
  const pagiDry = next12.filter((h) => !isHourWet(h) && h.hour >= 6 && h.hour <= 9);
  const sportWindow = soreDry[0] ?? pagiDry[0] ?? next12.find((h) => !isHourWet(h));
  const sportAdvice: ActivityCardAdvice = sportWindow
    ? {
        id: 'olahraga',
        title: 'Jalan Sore / Olahraga',
        statusLabel: 'Bisa Outdoor',
        tone: 'safe',
        bestWindow: `Sekitar ${sportWindow.hourLabel}`,
        recommendation: `Suhu ${sportWindow.temp}°C di jam ${sportWindow.hourLabel} pas buat jalan santai atau lari ringan.`,
        planB: 'Kalau gerimis turun saat jam olahraga, pindah ke yoga / pilates ringan di kamar.'
      }
    : {
        id: 'olahraga',
        title: 'Jalan Sore / Olahraga',
        statusLabel: 'Pilih Indoor',
        tone: 'info',
        bestWindow: 'Fleksibel di dalam',
        recommendation: 'Cuaca di luar kurang menentu untuk lari outdoor.',
        planB: 'Jika tiba-tiba cerah sore nanti, ganti jadi jalan santai 20 menit di sekitar rumah.'
      };

  const hangoutAdvice: ActivityCardAdvice =
    maxRain8 >= 55
      ? {
          id: 'nongkrong',
          title: 'Nongkrong / Hangout',
          statusLabel: 'Indoor Nyaman',
          tone: 'info',
          bestWindow: 'Kafe / Resto Beratap',
          recommendation:
            'Pilih tempat dengan ruangan indoor yang hangat & nyaman biar ngobrol nggak terganggu hujan.',
          planB: 'Kalau hujan tidak jadi turun, masih bisa pindah ke kursi semi-outdoor yang adem.'
        }
      : {
          id: 'nongkrong',
          title: 'Nongkrong / Hangout',
          statusLabel: 'Outdoor Oke',
          tone: 'safe',
          bestWindow: soreDry[0]?.hourLabel ?? 'Sore - Malam',
          recommendation:
            'Cuaca asyik buat kafe outdoor, taman kota, atau jajan sore di Alun-alun.',
          planB: 'Tetap pilih tempat yang punya area berteduh cadangan.'
        };

  return {
    outfit: {
      topLayer,
      footwear,
      skincareTip,
      uvBadge,
      checklist
    },
    activities: [jemurStatus, motorAdvice, sportAdvice, hangoutAdvice]
  };
}
