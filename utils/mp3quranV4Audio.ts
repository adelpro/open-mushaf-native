import {
  AUDIO_QUALITY_FILE_SUFFIX,
  type AudioStreamQuality,
} from './audioQuality';

export const DEFAULT_MP3QURAN_V4_BASE_URL = 'https://api.mp3quran.net/v4';
export const DEFAULT_MP3QURAN_AUDIO_CDN_URL = 'https://cdn.mp3quran.net/audio';

const trimTrailingSlashes = (value: string) => value.replace(/\/+$/, '');

/** Override with `EXPO_PUBLIC_MP3QURAN_V4_BASE_URL` in `.env`. */
export const MP3QURAN_V4_BASE_URL = trimTrailingSlashes(
  (typeof process !== 'undefined'
    ? process.env?.EXPO_PUBLIC_MP3QURAN_V4_BASE_URL
    : '') || DEFAULT_MP3QURAN_V4_BASE_URL,
);

/** Override with `EXPO_PUBLIC_MP3QURAN_AUDIO_CDN_URL` in `.env`. */
export const MP3QURAN_AUDIO_CDN_URL = trimTrailingSlashes(
  (typeof process !== 'undefined'
    ? process.env?.EXPO_PUBLIC_MP3QURAN_AUDIO_CDN_URL
    : '') || DEFAULT_MP3QURAN_AUDIO_CDN_URL,
);

export type RiwayaFamily =
  'hafs' | 'warsh' | 'qalun' | 'duri' | 'susi' | 'shubah' | 'bazzi';

export const RIWAYA_FAMILY_MP3QURAN_CODE: Record<RiwayaFamily, string> = {
  hafs: 'hafs_an_asim',
  warsh: 'warsh_an_nafi',
  qalun: 'qalun_an_nafi',
  duri: 'duri_an_abu_amr',
  susi: 'susi_an_abu_amr',
  shubah: 'shubah_an_asim',
  bazzi: 'bazzi_an_ibn_kathir',
};

export interface Mp3QuranV4Recitation {
  id: number;
  code: string;
  reciterName: string;
  riwayahCode: string;
  riwayahName: string;
  riwayaFamily: RiwayaFamily;
  audioBase: string;
  audioFilePattern: string;
  /** Quality tier patterns from `/v4/recitations` (`audio.files`). */
  audioFilePatterns?: Partial<Record<AudioStreamQuality, string>>;
  hasWordTimings: boolean;
}

export interface Mp3QuranV4SurahAudioFile {
  url: string;
  bytes: number | null;
  sha256: string | null;
  bitrateKbps: number | null;
  source: 'api' | 'legacy' | 'cdn';
}

export interface AyahTiming {
  ayah: number;
  startMs: number;
  endMs: number;
}

export interface WordTiming {
  ayah: number;
  word: number;
  startMs: number;
  endMs: number;
}

export interface Mp3QuranV4SurahTrack {
  recitationCode: string;
  surahNumber: number;
  surahName: string;
  /** Resolved original-quality URL (kept for compatibility). */
  audioUrl: string;
  /** Ready-to-play URLs per quality tier (`original`, `mp3_64`, `opus_48`). */
  audioFiles: Record<AudioStreamQuality, Mp3QuranV4SurahAudioFile>;
  durationMs?: number | null;
  ayahTimings: AyahTiming[];
  wordTimings: WordTiming[];
  wordsByAyah: Map<number, WordTiming[]>;
}

export interface ActiveAyahMatch {
  surah: number;
  aya: number;
  index: number;
  timing: AyahTiming;
}

export interface ActiveWordMatch {
  surah: number;
  aya: number;
  position: number;
  timing: WordTiming;
}

/**
 * Audited Hafs recitations with verified MP3Quran v4 word-level timings
 * (ported from adelpro/open-tarteel's follow-along probe).
 */
export const FOLLOW_ALONG_HAFS_V4_IDS: ReadonlySet<string> = new Set([
  'abdulaziz-ahmad/r1',
  'abdulaziz-turki/r1',
  'abdulaziz-zahrani/r1',
  'abdulbadi-ghailan/r1',
  'abdulbari-muhammad/r1',
  'abdulbari-thubaiti/r1',
  'abdulbasit-abdulsamad/r1',
  'abdulbasit-abdulsamad/r3',
  'abdulelah-aoun/r1',
  'abdulhadi-kanakeri/r1',
  'abdulkareem-hazmi/r1',
  'abdullah-abdal/r1',
  'abdullah-basfar/r1',
  'abdullah-buaijan/r1',
  'abdullah-ghailan/r1',
  'abdullah-juhani/r1',
  'abdullah-kamel/r1',
  'abdullah-kandari/r1',
  'abdullah-khalaf/r1',
  'abdullah-khayyat/r1',
  'abdullah-matrood/r1',
  'abdullah-mousa/r1',
  'abdullah-qarafi/r1',
  'abdulmohsen-harthi/r1',
  'abdulmohsen-obaikan/r1',
  'abdulmohsen-qasim/r1',
  'abdulrahman-badr/r1',
  'abdulrahman-majed/r1',
  'abdulrahman-oosi/r1',
  'abdulrahman-shahat/r1',
  'abdulrahman-sudais/r1',
  'abdulrahman-suwayid/r1',
  'abdulrasheed-sufi/r3',
  'abdulwadood-haneef/r1',
  'abdulwali-arkani/r1',
  'abubakr-shatri/r1',
  'adel-kalbani/r1',
  'adel-rayyan/r1',
  'ahmad-ajmi/r1',
  'ahmad-amer/r1',
  'ahmad-deeban/r1',
  'ahmad-hawashi/r1',
  'ahmad-hudhaifi/r1',
  'ahmad-masarawi/r1',
  'ahmad-naina/r1',
  'ahmad-nufais/r1',
  'ahmad-saber/r1',
  'ahmad-shaheen/r1',
  'ahmad-suwailem/r1',
  'ahmad-tarabulsi/r2',
  'akram-alaqmi/r1',
  'ali-hudhaifi/r1',
  'ali-jaber/r1',
  'ali-souissi/r1',
  'alijon-hamdan/r1',
  'anas-emadi/r1',
  'ashri-omran/r1',
  'asim-luhaidan/r1',
  'badr-turki/r1',
  'bandar-baleela/r1',
  'dawood-hamza/r1',
  'faisal-hajri/r1',
  'fares-abbad/r1',
  'fouad-khamiri/r1',
  'haitham-dukhain/r1',
  'hani-rifai/r1',
  'hashim-abudalal/r1',
  'hassan-daghriri/r1',
  'hassan-saleh/r1',
  'hatem-waer/r1',
  'ibrahim-akhdar/r1',
  'ibrahim-asiri/r1',
  'ibrahim-dosari/r2',
  'ibrahim-jormy/r1',
  'ibrahim-shahri/r1',
  'idrees-abkar/r1',
  'imad-hafez/r1',
  'islam-sobhi/r1',
  'issa-sanankoua/r1',
  'jamaan-osaimi/r1',
  'jamal-abdullah/r1',
  'junaid-abdullah/r1',
  'khalid-abdulkafi/r1',
  'khalid-jalil/r1',
  'khalid-mohammadi/r1',
  'khalid-mohanna/r1',
  'khalid-qahtani/r1',
  'khalid-ziyadi/r1',
  'khalifa-tunaiji/r1',
  'maher-muaiqly/r1',
  'maher-muaiqly/r3',
  'maher-shakhashiro/r1',
  'mahmoud-abdulhakam/r1',
  'mahmoud-banna/r1',
  'mahmoud-banna/r2',
  'mahmoud-harfoush/r1',
  'mahmoud-husary/r1',
  'mahmoud-husary/r2',
  'mahmoud-rifai/r1',
  'majed-zamil/r1',
  'malallah-jaber/r1',
  'mansour-salimi/r1',
  'mishary-alafasy/r1',
  'moeedh-harthi/r1',
  'muftah-saltani/r3',
  'muhammad-abdulkareem/r1',
  'muhammad-ayyub/r1',
  'muhammad-ayyub/r2',
  'muhammad-bukhait/r1',
  'muhammad-burhaji/r1',
  'muhammad-faqih/r1',
  'muhammad-jibreel/r1',
  'muhammad-khalil/r1',
  'muhammad-khan/r1',
  'muhammad-luhaidan/r1',
  'muhammad-minshawi/r1',
  'muhammad-minshawi/r2',
  'muhammad-minshawi/r4',
  'muhammad-monshed/r1',
  'muhammad-muhaisni/r1',
  'muhammad-shah/r1',
  'muhammad-shareef/r1',
  'muhammad-tablawi/r1',
  'muhammad-tablawi/r2',
  'muhammad-zubaidi/r1',
  'mukhtar-haj/r1',
  'musa-bilal/r1',
  'mustafa-azzawi/r1',
  'mustafa-ismail/r1',
  'mustafa-ismail/r2',
  'mustafa-lahouni/r1',
  'nabil-rifai/r1',
  'nadhir-maliki/r1',
  'nasser-asfour/r1',
  'nasser-majed/r1',
  'nasser-qatami/r1',
  'neama-hassan/r1',
  'omar-duraiwiz/r1',
  'peshawa-kurdi/r1',
  'raad-kurdi/r1',
  'rami-duais/r1',
  'saad-ghamdi/r1',
  'saad-muqrin/r1',
  'saber-abdulhakam/r1',
  'sahl-yassin/r1',
  'salah-budair/r1',
  'salah-bukhatir/r1',
  'salah-hashim/r1',
  'saleh-habdan/r1',
  'saleh-quraishi/r1',
  'saleh-sahood/r1',
  'saleh-shamrani/r1',
  'salman-siddiq/r1',
  'saud-shuraim/r1',
  'sayed-hashemi/r1',
  'sayed-ramadan/r1',
  'shirzad-taher/r1',
  'tawfeeq-sayegh/r1',
  'wadee-yamani/r1',
  'yahya-hawwa/r1',
  'yasser-dosari/r1',
  'yasser-qurashi/r1',
  'yasser-salama/r1',
  'yousef-ahmad/r1',
  'yousef-aidarous/r1',
  'yousef-shoaey/r1',
  'zain-ahmad/r1',
  'zaki-daghistani/r1',
]);

/**
 * Audited Warsh ('an Nafi' via al-Azraq) recitations with verified MP3Quran v4
 * word-level timings (ported from adelpro/open-tarteel).
 */
export const FOLLOW_ALONG_WARSH_V4_IDS: ReadonlySet<string> = new Set([
  'abdelmoujib-benkirane/r1',
  'abdulbasit-abdulsamad/r2',
  'ahmad-deeban/r7',
  'hicham-lharraz/r1',
  'ibrahim-dosari/r1',
  'laayoun-kouchi/r1',
  'mahmoud-husary/r3',
  'muhammad-iraoui/r1',
  'muhammad-saayed/r1',
  'omar-kazabri/r1',
  'rachid-belalia/r1',
  'yassen-jazairi/r1',
]);

/**
 * Audited Qalun ('an Nafi') recitations with verified MP3Quran v4 word & ayah timings.
 * Excludes multi-repetition Jame tracks (e.g. `saber-abdulhakam/r9`).
 */
export const FOLLOW_ALONG_QALUN_V4_IDS: ReadonlySet<string> = new Set([
  'ahmad-deeban/r5',
  'ahmad-tarabulsi/r1',
  'ali-hudhaifi/r2',
  'dokali-alim/r1',
  'ibrahim-kshidan/r1',
  'mahmoud-husary/r5',
  'marwan-akri/r1',
  'muhammad-abusnaina/r1',
  'muhammad-qeniwa/r1',
  'nour-al-din-al-maslati/r1',
  'saber-abdulhakam/r3',
  'saber-abdulhakam/r10',
  'tareq-daawob/r1',
  'waleed-naehi/r1',
]);

/**
 * Audited Duri ('an Abi 'Amr) recitations with verified MP3Quran v4 word & ayah timings.
 * Excludes multi-repetition Jame tracks (e.g. `saber-abdulhakam/r8`).
 */
export const FOLLOW_ALONG_DURI_V4_IDS: ReadonlySet<string> = new Set([
  'ahmad-deeban/r6',
  'fateh-zubair/r1',
  'mahmoud-husary/r4',
  'muftah-saltani/r1',
  'noreen-siddiq/r1',
  'saber-abdulhakam/r4',
]);

/** Audited Susi ('an Abi 'Amr) recitations with verified MP3Quran v4 timings. */
export const FOLLOW_ALONG_SUSI_V4_IDS: ReadonlySet<string> = new Set([
  'abdulrasheed-sufi/r2',
]);

/** Audited Shu'bah ('an 'Asim) recitations with verified MP3Quran v4 timings. */
export const FOLLOW_ALONG_SHUBAH_V4_IDS: ReadonlySet<string> = new Set([
  'ahmad-deeban/r2',
  'ali-hudhaifi/r3',
  'muftah-saltani/r4',
  'saber-abdulhakam/r7',
]);

/** Audited Bazzi ('an Ibn Kathir) recitations with verified MP3Quran v4 timings. */
export const FOLLOW_ALONG_BAZZI_V4_IDS: ReadonlySet<string> = new Set([
  'ahmad-deeban/r4',
  'okasha-kameny/r2',
]);

const FOLLOW_ALONG_ALLOWLIST_BY_FAMILY: Record<
  RiwayaFamily,
  ReadonlySet<string>
> = {
  hafs: FOLLOW_ALONG_HAFS_V4_IDS,
  warsh: FOLLOW_ALONG_WARSH_V4_IDS,
  qalun: FOLLOW_ALONG_QALUN_V4_IDS,
  duri: FOLLOW_ALONG_DURI_V4_IDS,
  susi: FOLLOW_ALONG_SUSI_V4_IDS,
  shubah: FOLLOW_ALONG_SHUBAH_V4_IDS,
  bazzi: FOLLOW_ALONG_BAZZI_V4_IDS,
};

export const FALLBACK_HAFS_RECITATIONS: Mp3QuranV4Recitation[] = [
  {
    id: 118,
    code: 'mishary-alafasy/r1',
    reciterName: 'مشاري العفاسي',
    riwayahCode: 'hafs_an_asim',
    riwayahName: 'حَفْص عَن عَاصِم',
    riwayaFamily: 'hafs',
    audioBase: 'https://server8.mp3quran.net/afs/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 113,
    code: 'mahmoud-husary/r1',
    reciterName: 'محمود خليل الحصري',
    riwayahCode: 'hafs_an_asim',
    riwayahName: 'حَفْص عَن عَاصِم',
    riwayaFamily: 'hafs',
    audioBase: 'https://server13.mp3quran.net/husr/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 107,
    code: 'muhammad-minshawi/r1',
    reciterName: 'محمد صديق المنشاوي',
    riwayahCode: 'hafs_an_asim',
    riwayahName: 'حَفْص عَن عَاصِم',
    riwayaFamily: 'hafs',
    audioBase: 'https://server10.mp3quran.net/minsh/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 49,
    code: 'abdulbasit-abdulsamad/r1',
    reciterName: 'عبدالباسط عبدالصمد',
    riwayahCode: 'hafs_an_asim',
    riwayahName: 'حَفْص عَن عَاصِم',
    riwayaFamily: 'hafs',
    audioBase: 'https://server7.mp3quran.net/basit/Almusshaf-Al-Mojawwad/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
];

export const FALLBACK_WARSH_RECITATIONS: Mp3QuranV4Recitation[] = [
  {
    id: 14,
    code: 'yassen-jazairi/r1',
    reciterName: 'القارئ ياسين',
    riwayahCode: 'warsh_an_nafi',
    riwayahName: 'وَرْش عَن نَافِع',
    riwayaFamily: 'warsh',
    audioBase: 'https://server11.mp3quran.net/qari/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 77,
    code: 'omar-kazabri/r1',
    reciterName: 'عمر القزابري',
    riwayahCode: 'warsh_an_nafi',
    riwayahName: 'وَرْش عَن نَافِع',
    riwayaFamily: 'warsh',
    audioBase: 'https://server9.mp3quran.net/omar_warsh/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 16,
    code: 'laayoun-kouchi/r1',
    reciterName: 'العيون الكوشي',
    riwayahCode: 'warsh_an_nafi',
    riwayahName: 'وَرْش عَن نَافِع',
    riwayaFamily: 'warsh',
    audioBase: 'https://server11.mp3quran.net/koshi/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 115,
    code: 'mahmoud-husary/r3',
    reciterName: 'محمود خليل الحصري',
    riwayahCode: 'warsh_an_nafi',
    riwayahName: 'وَرْش عَن نَافِع',
    riwayaFamily: 'warsh',
    audioBase: 'https://server13.mp3quran.net/husr/Rewayat-Warsh-A-n-Nafi/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
];

export const FALLBACK_QALUN_RECITATIONS: Mp3QuranV4Recitation[] = [
  {
    id: 221,
    code: 'mahmoud-husary/r5',
    reciterName: 'محمود خليل الحصري',
    riwayahCode: 'qalun_an_nafi',
    riwayahName: 'قَالُون عَن نَافِع',
    riwayaFamily: 'qalun',
    audioBase: 'https://server13.mp3quran.net/husr/Rewayat-Qalon-A-n-Nafi/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 73,
    code: 'ali-hudhaifi/r2',
    reciterName: 'علي بن عبدالرحمن الحذيفي',
    riwayahCode: 'qalun_an_nafi',
    riwayahName: 'قَالُون عَن نَافِع',
    riwayaFamily: 'qalun',
    audioBase: 'https://server9.mp3quran.net/huthifi_qalon/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 167,
    code: 'ahmad-tarabulsi/r1',
    reciterName: 'أحمد خضر الطرابلسي',
    riwayahCode: 'qalun_an_nafi',
    riwayahName: 'قَالُون عَن نَافِع',
    riwayaFamily: 'qalun',
    audioBase: 'https://server10.mp3quran.net/trablsi/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 175,
    code: 'dokali-alim/r1',
    reciterName: 'الدوكالي محمد العالم',
    riwayahCode: 'qalun_an_nafi',
    riwayahName: 'قَالُون عَن نَافِع',
    riwayaFamily: 'qalun',
    audioBase: 'https://server7.mp3quran.net/dokali/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
];

export const FALLBACK_DURI_RECITATIONS: Mp3QuranV4Recitation[] = [
  {
    id: 220,
    code: 'mahmoud-husary/r4',
    reciterName: 'محمود خليل الحصري',
    riwayahCode: 'duri_an_abu_amr',
    riwayahName: 'الدُّورِي عَن أَبِي عَمْرو',
    riwayaFamily: 'duri',
    audioBase: 'https://server13.mp3quran.net/husr/Rewayat-Aldori-A-n-Abi-Amr/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 130,
    code: 'noreen-siddiq/r1',
    reciterName: 'نورين محمد صديق',
    riwayahCode: 'duri_an_abu_amr',
    riwayahName: 'الدُّورِي عَن أَبِي عَمْرو',
    riwayaFamily: 'duri',
    audioBase:
      'https://server16.mp3quran.net/nourin_siddig/Rewayat-Aldori-A-n-Abi-Amr/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 178,
    code: 'fateh-zubair/r1',
    reciterName: 'الفاتح محمد الزبير',
    riwayahCode: 'duri_an_abu_amr',
    riwayahName: 'الدُّورِي عَن أَبِي عَمْرو',
    riwayaFamily: 'duri',
    audioBase: 'https://server6.mp3quran.net/fateh/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 124,
    code: 'muftah-saltani/r1',
    reciterName: 'مفتاح السلطني',
    riwayahCode: 'duri_an_abu_amr',
    riwayahName: 'الدُّورِي عَن أَبِي عَمْرو',
    riwayaFamily: 'duri',
    audioBase:
      'https://server14.mp3quran.net/muftah_sultany/Rewayat-Aldori-A-n-Abi-Amr/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
];

export const FALLBACK_SUSI_RECITATIONS: Mp3QuranV4Recitation[] = [
  {
    id: 63,
    code: 'abdulrasheed-sufi/r2',
    reciterName: 'عبدالرشيد صوفي',
    riwayahCode: 'susi_an_abu_amr',
    riwayahName: 'السُّوسِي عَن أَبِي عَمْرو',
    riwayaFamily: 'susi',
    audioBase:
      'https://server16.mp3quran.net/soufi/Rewayat-Assosi-A-n-Abi-Amr/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
];

export const FALLBACK_SHUBAH_RECITATIONS: Mp3QuranV4Recitation[] = [
  {
    id: 256,
    code: 'ali-hudhaifi/r3',
    reciterName: 'علي بن عبدالرحمن الحذيفي',
    riwayahCode: 'shubah_an_asim',
    riwayahName: 'شُعْبَة عَن عَاصِم',
    riwayaFamily: 'shubah',
    audioBase: 'https://server9.mp3quran.net/hthfi/Rewayat-Sho-bah-A-n-Asim/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 227,
    code: 'ahmad-deeban/r2',
    reciterName: 'أحمد ديبان',
    riwayahCode: 'shubah_an_asim',
    riwayahName: 'شُعْبَة عَن عَاصِم',
    riwayaFamily: 'shubah',
    audioBase: 'https://server16.mp3quran.net/deban/Rewayat-Sho-bah-A-n-Asim/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 163,
    code: 'muftah-saltani/r4',
    reciterName: 'مفتاح السلطني',
    riwayahCode: 'shubah_an_asim',
    riwayahName: 'شُعْبَة عَن عَاصِم',
    riwayaFamily: 'shubah',
    audioBase:
      'https://server14.mp3quran.net/muftah_sultany/Rewayat_Sho-bah-A-n-Asim/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
];

export const FALLBACK_BAZZI_RECITATIONS: Mp3QuranV4Recitation[] = [
  {
    id: 230,
    code: 'ahmad-deeban/r4',
    reciterName: 'أحمد ديبان',
    riwayahCode: 'bazzi_an_ibn_kathir',
    riwayahName: 'البَزِّي عَن ابْن كَثِير',
    riwayaFamily: 'bazzi',
    audioBase:
      'https://server16.mp3quran.net/deban/Rewayat-Albizi-A-n-Ibn-Katheer/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
  {
    id: 247,
    code: 'okasha-kameny/r2',
    reciterName: 'عكاشة كميني',
    riwayahCode: 'bazzi_an_ibn_kathir',
    riwayahName: 'البَزِّي عَن ابْن كَثِير',
    riwayaFamily: 'bazzi',
    audioBase:
      'https://server16.mp3quran.net/okasha/Rewayat-Albizi-A-n-Ibn-Katheer/',
    audioFilePattern: '{surah:03d}.mp3',
    hasWordTimings: true,
  },
];

const FALLBACK_BY_FAMILY: Record<RiwayaFamily, Mp3QuranV4Recitation[]> = {
  hafs: FALLBACK_HAFS_RECITATIONS,
  warsh: FALLBACK_WARSH_RECITATIONS,
  qalun: FALLBACK_QALUN_RECITATIONS,
  duri: FALLBACK_DURI_RECITATIONS,
  susi: FALLBACK_SUSI_RECITATIONS,
  shubah: FALLBACK_SHUBAH_RECITATIONS,
  bazzi: FALLBACK_BAZZI_RECITATIONS,
};

export function getFallbackRecitationsForFamily(
  family: RiwayaFamily,
): Mp3QuranV4Recitation[] {
  return FALLBACK_BY_FAMILY[family] ?? FALLBACK_HAFS_RECITATIONS;
}

const FEATURED_HAFS_ORDER = [
  'mishary-alafasy/r1',
  'mahmoud-husary/r1',
  'muhammad-minshawi/r1',
  'abdulbasit-abdulsamad/r1',
  'saad-ghamdi/r1',
  'yasser-dosari/r1',
  'badr-turki/r1',
  'maher-muaiqly/r1',
  'abdulrahman-sudais/r1',
  'saud-shuraim/r1',
  'fares-abbad/r1',
  'nasser-qatami/r1',
  'idrees-abkar/r1',
  'islam-sobhi/r1',
];

const FEATURED_WARSH_ORDER = [
  'yassen-jazairi/r1',
  'omar-kazabri/r1',
  'laayoun-kouchi/r1',
  'rachid-belalia/r1',
  'mahmoud-husary/r3',
  'ibrahim-dosari/r1',
];

const FEATURED_BY_FAMILY: Partial<Record<RiwayaFamily, readonly string[]>> = {
  hafs: FEATURED_HAFS_ORDER,
  warsh: FEATURED_WARSH_ORDER,
  qalun: [
    'mahmoud-husary/r5',
    'ali-hudhaifi/r2',
    'ahmad-tarabulsi/r1',
    'dokali-alim/r1',
  ],
  duri: [
    'mahmoud-husary/r4',
    'noreen-siddiq/r1',
    'fateh-zubair/r1',
    'muftah-saltani/r1',
  ],
  susi: ['abdulrasheed-sufi/r2'],
  shubah: ['ali-hudhaifi/r3', 'ahmad-deeban/r2', 'muftah-saltani/r4'],
  bazzi: ['ahmad-deeban/r4', 'okasha-kameny/r2'],
};

/**
 * MP3Quran v4 splits `بَعْدَمَا` into two timed words in these three Hafs ayat.
 * Map both halves to the stored word index and shift subsequent words down by 1
 * (exact mapping from `adelpro/open-tarteel/src/services/quran-text/words.ts`).
 */
export const MP3QURAN_V4_SPLITS: Readonly<Record<string, number>> = {
  '2:181': 3,
  '8:6': 4,
  '13:37': 8,
};

export function storedFromMp3quranV4(
  ayahKey: string,
  providerWord: number,
): number {
  const split = MP3QURAN_V4_SPLITS[ayahKey];
  if (!split) return providerWord;
  if (providerWord < split) return providerWord;
  if (providerWord <= split + 1) return split;
  return providerWord - 1;
}

const toFiniteNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

/**
 * Parse MP3Quran v4 word rows (`[ayah, word, startMs, endMs, occurrence]`).
 * Skips `ayah === 0` (non-numbered basmala) and malformed/reversed intervals.
 */
export function parseMp3quranV4Words(rows: unknown): WordTiming[] {
  if (!Array.isArray(rows)) return [];
  const words: WordTiming[] = [];

  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 4) continue;
    const ayah = toFiniteNumber(row[0]);
    const word = toFiniteNumber(row[1]);
    const startMs = toFiniteNumber(row[2]);
    const endMs = toFiniteNumber(row[3]);
    if (ayah == null || word == null || startMs == null || endMs == null) {
      continue;
    }
    if (!Number.isInteger(ayah) || ayah < 1) continue;
    if (!Number.isInteger(word) || word < 1) continue;
    if (endMs <= startMs) continue;
    words.push({ ayah, word, startMs, endMs });
  }

  return words;
}

export function groupWordsByAyah(
  words: readonly WordTiming[],
): Map<number, WordTiming[]> {
  const grouped = new Map<number, WordTiming[]>();
  for (const item of words) {
    const list = grouped.get(item.ayah) ?? [];
    list.push(item);
    grouped.set(item.ayah, list);
  }
  return grouped;
}

/**
 * Binary-search the active ayah at `positionMs`. Gaps and trailing silence keep
 * the most recently started ayah lit (matching `open-tarteel`'s `ayahAt`).
 */
export function findActiveAyahAtPosition(
  ayahTimings: readonly AyahTiming[],
  positionMs: number,
  surahNumber = 1,
): ActiveAyahMatch | null {
  if (!ayahTimings.length) return null;
  if (positionMs < ayahTimings[0].startMs) {
    return {
      surah: surahNumber,
      aya: ayahTimings[0].ayah,
      index: 0,
      timing: ayahTimings[0],
    };
  }

  let low = 0;
  let high = ayahTimings.length - 1;
  let foundIdx = 0;

  while (low <= high) {
    const mid = (low + high) >> 1;
    if (ayahTimings[mid].startMs <= positionMs) {
      foundIdx = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  const timing = ayahTimings[foundIdx];
  return {
    surah: surahNumber,
    aya: timing.ayah,
    index: foundIdx,
    timing,
  };
}

/**
 * Resolve the active word within `ayah` at `positionMs`, holding the most
 * recently spoken word during brief inter-word silences inside the ayah.
 */
export function findActiveWordAtPosition(
  wordsByAyah: ReadonlyMap<number, readonly WordTiming[]>,
  surahNumber: number,
  ayahNumber: number,
  positionMs: number,
  applyHafsSplits = true,
): ActiveWordMatch | null {
  const words = wordsByAyah.get(ayahNumber);
  if (!words || words.length === 0) return null;

  const ayahKey = `${surahNumber}:${ayahNumber}`;
  let latestStarted: WordTiming | null = null;

  for (const row of words) {
    if (positionMs >= row.startMs && positionMs < row.endMs) {
      const position = applyHafsSplits
        ? storedFromMp3quranV4(ayahKey, row.word)
        : row.word;
      return {
        surah: surahNumber,
        aya: ayahNumber,
        position,
        timing: row,
      };
    }
    if (
      row.startMs <= positionMs &&
      (!latestStarted || row.startMs >= latestStarted.startMs)
    ) {
      latestStarted = row;
    }
  }

  if (!latestStarted) return null;
  const position = applyHafsSplits
    ? storedFromMp3quranV4(ayahKey, latestStarted.word)
    : latestStarted.word;
  return {
    surah: surahNumber,
    aya: ayahNumber,
    position,
    timing: latestStarted,
  };
}

export function findStartMsForTarget(
  track: Pick<
    Mp3QuranV4SurahTrack,
    'surahNumber' | 'ayahTimings' | 'wordsByAyah'
  >,
  riwayaFamily: RiwayaFamily,
  targetAyah: number,
  targetWordPosition = 1,
): number {
  const applyHafsSplits = riwayaFamily === 'hafs';
  if (targetWordPosition > 1) {
    const words = track.wordsByAyah.get(targetAyah);
    const ayahKey = `${track.surahNumber}:${targetAyah}`;
    const wordMatch = words?.find((w) => {
      const mapped = applyHafsSplits
        ? storedFromMp3quranV4(ayahKey, w.word)
        : w.word;
      return mapped === targetWordPosition;
    });
    if (wordMatch) return wordMatch.startMs;
  }

  const ayahMatch = track.ayahTimings.find((t) => t.ayah === targetAyah);
  if (ayahMatch) return ayahMatch.startMs;

  const firstWord = track.wordsByAyah.get(targetAyah)?.[0];
  return firstWord?.startMs ?? 0;
}

export function buildSurahAudioUrl(
  recitation: Pick<Mp3QuranV4Recitation, 'audioBase' | 'audioFilePattern'>,
  surahNumber: number,
): string {
  const pattern = recitation.audioFilePattern || '{surah:03d}.mp3';
  const file = pattern.replace(
    '{surah:03d}',
    String(surahNumber).padStart(3, '0'),
  );
  const base = recitation.audioBase.endsWith('/')
    ? recitation.audioBase
    : `${recitation.audioBase}/`;
  return `${base}${file}`;
}

export function buildMp3QuranCdnAudioUrl(
  recitationCode: string,
  surahNumber: number,
  quality: AudioStreamQuality,
): string {
  const codePath = recitationCode
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const padded = String(surahNumber).padStart(3, '0');
  return `${MP3QURAN_AUDIO_CDN_URL}/${codePath}/${padded}${AUDIO_QUALITY_FILE_SUFFIX[quality]}`;
}

/**
 * Synchronous quality-tier URL resolver. Uses the recitation's catalog pattern
 * when present and falls back to the canonical MP3Quran CDN folder pattern
 * documented at https://docs.mp3quran.net (quality tiers: original, mp3_64,
 * opus_48).
 */
export function buildSurahAudioQualityUrl(
  recitation: Pick<
    Mp3QuranV4Recitation,
    'code' | 'audioBase' | 'audioFilePattern' | 'audioFilePatterns'
  >,
  surahNumber: number,
  quality: AudioStreamQuality,
): string {
  const pattern =
    recitation.audioFilePatterns?.[quality] ??
    (quality === 'original'
      ? recitation.audioFilePattern || '{surah:03d}.mp3'
      : undefined);
  if (pattern && recitation.audioBase) {
    const file = pattern.replace(
      '{surah:03d}',
      String(surahNumber).padStart(3, '0'),
    );
    const base = recitation.audioBase.endsWith('/')
      ? recitation.audioBase
      : `${recitation.audioBase}/`;
    return `${base}${file}`;
  }
  return buildMp3QuranCdnAudioUrl(recitation.code, surahNumber, quality);
}

const AUDIO_QUALITY_FALLBACK_ORDER: Record<
  AudioStreamQuality,
  AudioStreamQuality[]
> = {
  original: ['original', 'mp3_64', 'opus_48'],
  mp3_64: ['mp3_64', 'original', 'opus_48'],
  opus_48: ['opus_48', 'original', 'mp3_64'],
};

export function resolveSurahAudioFileUrl(
  track: Pick<Mp3QuranV4SurahTrack, 'audioFiles' | 'audioUrl'>,
  quality: AudioStreamQuality = 'original',
): string {
  for (const tier of AUDIO_QUALITY_FALLBACK_ORDER[quality]) {
    const file = track.audioFiles?.[tier];
    if (file?.url) return file.url;
  }
  return track.audioUrl;
}

type RawRecitationItem = {
  id: number;
  code?: string;
  reciter?: { name?: string };
  riwayahs?: { code?: string; name?: string }[];
  tariq?: { code?: string; name?: string } | null;
  coverage?: { complete?: boolean; surahs?: number[] };
  audio?: {
    base?: string;
    files?: Partial<Record<AudioStreamQuality, string>>;
  };
};

let cachedRawCatalog: RawRecitationItem[] | null = null;
const surahTrackCache = new Map<string, Mp3QuranV4SurahTrack>();

function isAsbahani(item: RawRecitationItem): boolean {
  return (
    item.tariq?.code === 'asbahani' ||
    /asbahani|اصبهاني|أصبهاني/i.test(
      `${item.tariq?.name ?? ''} ${item.riwayahs?.[0]?.name ?? ''}`,
    )
  );
}

function sortRecitations(
  items: Mp3QuranV4Recitation[],
  family: RiwayaFamily,
): Mp3QuranV4Recitation[] {
  const featured = FEATURED_BY_FAMILY[family] ?? [];
  const featuredRank = new Map(featured.map((code, index) => [code, index]));

  return [...items].sort((a, b) => {
    const rankA = featuredRank.get(a.code) ?? Number.MAX_SAFE_INTEGER;
    const rankB = featuredRank.get(b.code) ?? Number.MAX_SAFE_INTEGER;
    if (rankA !== rankB) return rankA - rankB;
    return a.reciterName.localeCompare(b.reciterName, 'ar');
  });
}

async function fetchRawCatalog(): Promise<RawRecitationItem[]> {
  if (cachedRawCatalog) return cachedRawCatalog;

  const items: RawRecitationItem[] = [];
  let url: string | undefined =
    `${MP3QURAN_V4_BASE_URL}/recitations?locale=ar&all=true`;
  let guard = 0;

  while (url && guard < 10) {
    guard += 1;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const body = (await res.json()) as {
      data?: RawRecitationItem[];
      links?: { next?: string };
    };
    if (!Array.isArray(body.data)) {
      throw new Error('Unexpected MP3Quran v4 response');
    }
    items.push(...body.data);
    url = body.links?.next
      ? new URL(body.links.next, MP3QURAN_V4_BASE_URL).toString()
      : undefined;
  }

  cachedRawCatalog = items;
  return items;
}

export async function fetchMp3QuranV4Recitations(
  family: RiwayaFamily,
): Promise<Mp3QuranV4Recitation[]> {
  const allowlist = FOLLOW_ALONG_ALLOWLIST_BY_FAMILY[family];
  const fallback = getFallbackRecitationsForFamily(family);
  const requiredRiwayahCode = RIWAYA_FAMILY_MP3QURAN_CODE[family];

  try {
    const rawItems = await fetchRawCatalog();
    const mapped: Mp3QuranV4Recitation[] = [];

    for (const item of rawItems) {
      if (!item.code || !allowlist.has(item.code) || !item.audio?.base) {
        continue;
      }
      const matchedRiwayah = item.riwayahs?.find(
        (r) => r.code === requiredRiwayahCode,
      );
      if (!matchedRiwayah) {
        continue;
      }
      if (family === 'warsh' && isAsbahani(item)) {
        continue;
      }
      mapped.push({
        id: item.id,
        code: item.code,
        reciterName: item.reciter?.name ?? item.code,
        riwayahCode: matchedRiwayah.code ?? requiredRiwayahCode,
        riwayahName: matchedRiwayah.name ?? fallback[0]?.riwayahName ?? '',
        riwayaFamily: family,
        audioBase: item.audio.base,
        audioFilePattern: item.audio.files?.original ?? '{surah:03d}.mp3',
        audioFilePatterns: item.audio.files,
        hasWordTimings: true,
      });
    }

    if (mapped.length > 0) {
      return sortRecitations(mapped, family);
    }
  } catch {
    // Fall back to verified built-in recitations when offline or rate-limited.
  }

  return fallback;
}

function synthesizeAyahTimingsFromWords(
  wordTimings: readonly WordTiming[],
): AyahTiming[] {
  const bounds = new Map<number, { startMs: number; endMs: number }>();
  for (const w of wordTimings) {
    const existing = bounds.get(w.ayah);
    if (!existing) {
      bounds.set(w.ayah, { startMs: w.startMs, endMs: w.endMs });
    } else {
      existing.startMs = Math.min(existing.startMs, w.startMs);
      existing.endMs = Math.max(existing.endMs, w.endMs);
    }
  }
  return Array.from(bounds.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([ayah, span]) => ({
      ayah,
      startMs: span.startMs,
      endMs: span.endMs,
    }));
}

type RawSurahFile = {
  url?: string;
  bytes?: number | null;
  sha256?: string | null;
  bitrate_kbps?: number | null;
};

type RawSurahMetadata = {
  duration_ms?: number | null;
  files?: Partial<Record<AudioStreamQuality, RawSurahFile>>;
};

function buildSurahAudioFiles(
  recitation: Mp3QuranV4Recitation,
  surahNumber: number,
  apiFiles?: RawSurahMetadata['files'],
): Record<AudioStreamQuality, Mp3QuranV4SurahAudioFile> {
  const makeFile = (quality: AudioStreamQuality): Mp3QuranV4SurahAudioFile => {
    const apiFile = apiFiles?.[quality];
    const apiUrl = typeof apiFile?.url === 'string' ? apiFile.url.trim() : '';
    if (apiUrl) {
      return {
        url: apiUrl,
        bytes: apiFile?.bytes ?? null,
        sha256: apiFile?.sha256 ?? null,
        bitrateKbps: apiFile?.bitrate_kbps ?? null,
        source: 'api',
      };
    }
    const pattern =
      recitation.audioFilePatterns?.[quality] ??
      (quality === 'original' ? recitation.audioFilePattern : undefined);
    const usesCatalogBase = Boolean(pattern && recitation.audioBase);
    return {
      url: buildSurahAudioQualityUrl(recitation, surahNumber, quality),
      bytes: null,
      sha256: null,
      bitrateKbps: null,
      source: usesCatalogBase
        ? quality === 'original'
          ? 'legacy'
          : 'api'
        : 'cdn',
    };
  };

  return {
    original: makeFile('original'),
    mp3_64: makeFile('mp3_64'),
    opus_48: makeFile('opus_48'),
  };
}

export async function fetchMp3QuranV4SurahTrack(
  recitation: Mp3QuranV4Recitation,
  surahNumber: number,
  surahName?: string,
): Promise<Mp3QuranV4SurahTrack> {
  const cacheKey = `${recitation.code}:${surahNumber}`;
  const cached = surahTrackCache.get(cacheKey);
  if (cached) return cached;

  // Folder address documented at https://docs.mp3quran.net:
  // /v4/recitations/{reciter}/r{n}/surahs/{surah}
  const recitationPath = recitation.code
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const baseTrackPath = `${MP3QURAN_V4_BASE_URL}/recitations/${recitationPath}/surahs/${surahNumber}`;
  const [surahRes, ayahRes, wordRes] = await Promise.allSettled([
    fetch(baseTrackPath),
    fetch(`${baseTrackPath}/ayah-timings`),
    fetch(`${baseTrackPath}/word-timings`),
  ]);

  let ayahTimings: AyahTiming[] = [];
  let wordTimings: WordTiming[] = [];
  let timingNetworkSucceeded = false;
  let surahMetadata: RawSurahMetadata | undefined;
  let durationMs: number | null | undefined;

  if (surahRes.status === 'fulfilled' && surahRes.value.ok) {
    const body = (await surahRes.value.json()) as {
      data?: RawSurahMetadata;
    };
    surahMetadata = body.data;
    durationMs = body.data?.duration_ms ?? null;
  }

  if (ayahRes.status === 'fulfilled' && ayahRes.value.ok) {
    timingNetworkSucceeded = true;
    const body = (await ayahRes.value.json()) as {
      data?: { ayahs?: [number, number, number][] };
    };
    ayahTimings = (body.data?.ayahs ?? [])
      .filter((row) => Array.isArray(row) && row.length >= 3 && row[0] > 0)
      .map(([ayah, startMs, endMs]) => ({ ayah, startMs, endMs }))
      .sort((a, b) => a.startMs - b.startMs);
  }

  if (wordRes.status === 'fulfilled' && wordRes.value.ok) {
    timingNetworkSucceeded = true;
    const body = (await wordRes.value.json()) as {
      data?: { words?: unknown };
    };
    wordTimings = parseMp3quranV4Words(body.data?.words);
  }

  if (!timingNetworkSucceeded) {
    throw new Error(`تعذر تحميل توقيتات التلاوة للسورة ${surahNumber}`);
  }

  if (ayahTimings.length === 0 && wordTimings.length > 0) {
    ayahTimings = synthesizeAyahTimingsFromWords(wordTimings);
  }

  const audioFiles = buildSurahAudioFiles(
    recitation,
    surahNumber,
    surahMetadata?.files,
  );

  const track: Mp3QuranV4SurahTrack = {
    recitationCode: recitation.code,
    surahNumber,
    surahName: surahName ?? `سورة ${surahNumber}`,
    audioUrl: audioFiles.original.url,
    audioFiles,
    durationMs,
    ayahTimings,
    wordTimings,
    wordsByAyah: groupWordsByAyah(wordTimings),
  };

  surahTrackCache.set(cacheKey, track);
  return track;
}
