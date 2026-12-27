import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  FileText,
  Tags,
  Clapperboard,
  Calendar,
  Film,
  Plus,
  Trash2,
  Download,
  Upload,
  Printer,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  X,
  Columns,
  GitBranch,
  Sparkles,
  Image as ImageIcon,
  Pencil,
  Copy,
  ArrowUp,
  ArrowDown,
  Grid,
  Sun,
  Moon,
  FolderOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Undo2,
  Redo2,
  Eraser,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  RotateCcw,
  Repeat,
  Star,
  Volume2,
  VolumeX,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Users,
  MapPin,
  Camera,
  Lightbulb,
  Compass,
  HardDrive,
  Sliders,
  PlusCircle,
  Eye,
  FileCode
} from 'lucide-react';

// ============================================================================
// CONSTANTS & CONFIGURATION
// ============================================================================

const STORAGE_KEY = 'pixel_script_v2_1_projects';

const DEFAULT_CATEGORIES = [
  { id: 'cast', label: 'Cast', color: '#255C99', bg: 'rgba(37, 92, 153, 0.28)' },
  { id: 'extras', label: 'Extras', color: '#5A7D9A', bg: 'rgba(90, 125, 154, 0.26)' },
  { id: 'props', label: 'Props', color: '#CCAD8F', bg: 'rgba(204, 173, 143, 0.26)' },
  { id: 'set_dressing', label: 'Set Dressing', color: '#9E8264', bg: 'rgba(158, 130, 100, 0.26)' },
  { id: 'wardrobe', label: 'Wardrobe', color: '#B3001B', bg: 'rgba(179, 0, 27, 0.28)' },
  { id: 'makeup', label: 'Makeup & Hair', color: '#C26B8A', bg: 'rgba(194, 107, 138, 0.26)' },
  { id: 'location', label: 'Location', color: '#7EA3CC', bg: 'rgba(126, 163, 204, 0.26)' },
  { id: 'sound', label: 'SFX / Sound', color: '#4A9E9A', bg: 'rgba(74, 158, 154, 0.26)' },
  { id: 'vehicles', label: 'Vehicles', color: '#D48C46', bg: 'rgba(212, 140, 70, 0.26)' },
  { id: 'vfx', label: 'VFX / SPFX', color: '#8C6BB1', bg: 'rgba(140, 107, 177, 0.26)' }
];

const BLOCK_TYPES = [
  { id: 'scene', label: 'Scene Heading', short: 'Scene' },
  { id: 'action', label: 'Action', short: 'Action' },
  { id: 'character', label: 'Character', short: 'Character' },
  { id: 'parenthetical', label: 'Parenthetical', short: 'Paren' },
  { id: 'dialogue', label: 'Dialogue', short: 'Dialogue' },
  { id: 'transition', label: 'Transition', short: 'Trans' }
];

const SHOT_SIZES = ['EWS', 'WS', 'FS', 'MFS', 'MS', 'MCU', 'CU', 'ECU', 'OTS', 'POV', 'Insert', 'Two-Shot'];
const CAMERA_ANGLES = ['Eye Level', 'Low', 'High', 'Overhead', 'Dutch', 'Worm Eye', 'OTS'];
const CAMERA_MOVEMENTS = ['Static', 'Pan', 'Tilt', 'Dolly', 'Track', 'Handheld', 'Gimbal', 'Steadicam', 'Crane', 'Zoom', 'Whip Pan'];
const LENSES = ['18mm', '24mm', '35mm', '50mm', '85mm', '135mm'];
const SETUP_GROUPS = ['Setup A', 'Setup B', 'Setup C', 'Setup D', 'Setup E'];
const MOOD_TAG_PRESETS = ['Lighting Ref', 'Color Mood', 'Composition', 'Lens / DOF', 'Wardrobe', 'Location Vibe'];

// ============================================================================
// UTILITY HELPERS (UID, WEB AUDIO CLAPPER, IMAGE COMPRESSION, DEMO SVGs)
// ============================================================================

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

let sharedAudioCtx = null;

function unlockAudioContext() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch (e) {
    console.warn('AudioContext unavailable:', e);
    return null;
  }
}

function playClapSound(softSticks = false, delaySec = 0) {
  try {
    const ctx = unlockAudioContext();
    if (!ctx) return;

    const start = ctx.currentTime + Math.max(0, delaySec);
    const master = ctx.createGain();
    master.gain.setValueAtTime(softSticks ? 0.48 : 1.0, start);
    master.connect(ctx.destination);

    // Layer 1: Crisp hardwood transient crack (shaped noise burst + short slapback)
    const duration = 0.14;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t / 0.016) + 0.25 * Math.exp(-Math.abs(t - 0.018) / 0.008);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(softSticks ? 700 : 900, start);

    const peak = ctx.createBiquadFilter();
    peak.type = 'peaking';
    peak.frequency.setValueAtTime(softSticks ? 1600 : 2400, start);
    peak.Q.setValueAtTime(1.4, start);
    peak.gain.setValueAtTime(10, start);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(1.35, start);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    noise.connect(highpass);
    highpass.connect(peak);
    peak.connect(noiseGain);
    noiseGain.connect(master);
    noise.start(start);
    noise.stop(start + duration + 0.01);

    // Layer 2: Resonant wooden slate body clack (two detuned hardwood harmonics)
    [softSticks ? 720 : 980, softSticks ? 1280 : 1720].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'square';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.32, start + 0.045);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq, start);
      bp.Q.setValueAtTime(2.5, start);

      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(idx === 0 ? 0.85 : 0.35, start);
      oscGain.gain.exponentialRampToValueAtTime(0.001, start + 0.055);

      osc.connect(bp);
      bp.connect(oscGain);
      oscGain.connect(master);
      osc.start(start);
      osc.stop(start + 0.06);
    });
  } catch (e) {
    console.warn('Audio playback skipped:', e);
  }
}

function compressImageFile(file, maxWidth = 960, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

const makeSvgUri = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const SKETCH_PLATFORM = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#F5F1E8"/><line x1="0" y1="125" x2="320" y2="125" stroke="#262626" stroke-width="2"/><line x1="40" y1="20" x2="280" y2="20" stroke="#255C99" stroke-width="3" stroke-dasharray="18 14"/><circle cx="110" cy="82" r="10" fill="none" stroke="#181818" stroke-width="2.5"/><path d="M96 125 L103 94 L117 94 L124 125" fill="none" stroke="#181818" stroke-width="2.5"/><rect x="128" y="108" width="18" height="16" fill="none" stroke="#CCAD8F" stroke-width="2.5"/><path d="M160 152 L215 152 M205 145 L215 152 L205 159" stroke="#B3001B" stroke-width="2.5" fill="none"/></svg>`
);

const SKETCH_CU_WATCH = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#F5F1E8"/><rect x="135" y="10" width="50" height="160" rx="8" fill="none" stroke="#262626" stroke-width="2.5"/><circle cx="160" cy="90" r="38" fill="#FAF8F4" stroke="#181818" stroke-width="3"/><line x1="160" y1="90" x2="160" y2="62" stroke="#181818" stroke-width="3"/><line x1="160" y1="90" x2="152" y2="64" stroke="#B3001B" stroke-width="2"/><text x="160" y="156" text-anchor="middle" font-family="monospace" font-size="11" fill="#255C99">11:58 PM</text></svg>`
);

const SKETCH_OTS = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#F5F1E8"/><path d="M10 180 C15 110 75 100 105 180" fill="#262626" opacity="0.85"/><circle cx="215" cy="74" r="22" fill="none" stroke="#181818" stroke-width="2.5"/><path d="M178 180 C185 120 245 120 252 180" fill="none" stroke="#181818" stroke-width="2.5"/><path d="M115 80 L175 76" stroke="#B3001B" stroke-width="2" stroke-dasharray="5 4"/></svg>`
);

const MOOD_NOIR_BLUE = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0D1B2A"/><stop offset="55%" stop-color="#255C99"/><stop offset="100%" stop-color="#141414"/></linearGradient></defs><rect width="320" height="180" fill="url(#g1)"/><rect x="40" y="24" width="240" height="8" rx="4" fill="#7EA3CC" opacity="0.85"/><rect x="90" y="130" width="140" height="3" fill="#7EA3CC" opacity="0.45"/></svg>`
);

const MOOD_RED_FLARE = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><radialGradient id="g2" cx="72%" cy="38%" r="58%"><stop offset="0%" stop-color="#B3001B"/><stop offset="55%" stop-color="#3B0B14"/><stop offset="100%" stop-color="#141414"/></radialGradient></defs><rect width="320" height="180" fill="url(#g2)"/><line x1="0" y1="120" x2="320" y2="120" stroke="#CCAD8F" stroke-opacity="0.3" stroke-width="2"/></svg>`
);

const MOOD_WARM_DINER = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#CCAD8F"/><stop offset="60%" stop-color="#5E4632"/><stop offset="100%" stop-color="#1E1915"/></linearGradient></defs><rect width="320" height="180" fill="url(#g3)"/><circle cx="110" cy="115" r="24" fill="#EAE6DF" opacity="0.25"/><circle cx="205" cy="115" r="24" fill="#EAE6DF" opacity="0.2"/></svg>`
);

// ============================================================================
// PRE-LOADED SAMPLE PROJECTS (SIMHAYE BISADA FA + ENGLISH LTR)
// ============================================================================

const SIMHAYE_BISADA_BLOCKS = [
  { id: 'sb-1', type: 'transition', text: 'باز شدن از سیاهی' },
  { id: 'sb-2', type: 'scene', text: '۱. خارجی - پارک - روز' },
  { id: 'sb-3', type: 'action', text: 'صدای خنده و جیغ بچه‌ها پارک شلوغ را پر می‌کند. مادران کالسکه‌های بچه را در مسیرها هل می‌دهند؛ برخی روی نیمکت‌ها نشسته‌اند و رهگذران را تماشا می‌کنند. چند نفر با هدفون پیاده‌روی می‌کنند یا می‌دوند.' },
  { id: 'sb-4', type: 'action', text: 'نمای نزدیک: دو دست به هم نزدیک می‌شوند. دست‌های خاکی و خسته‌ی سینا (۲۵) یک بسته دستمال کاغذی را با اسکناس ده‌لیری مچاله‌ای در دست یکی از رهگذران مبادله می‌کند.' },
  { id: 'sb-5', type: 'action', text: 'سینا با لباس‌های کهنه و رنگ‌ورورفته، کفش‌ها و شلوار خاکی، با جعبه‌ای پر از دستمال در بغل سر تکان می‌دهد، تشکر می‌کند و به راهش ادامه می‌دهد. اسکناس را با احتیاط در جیبش می‌گذارد، خاک شلوارش را می‌تکاند و جلو می‌رود.' },
  { id: 'sb-6', type: 'action', text: 'با قدم‌هایی مردد و آهسته به رهگذران نزدیک می‌شود و به آن‌ها دستمال تعارف می‌کند.' },
  { id: 'sb-7', type: 'character', text: 'سینا' },
  { id: 'sb-8', type: 'parenthetical', text: '(با صدای آرام)' },
  { id: 'sb-9', type: 'dialogue', text: 'داداش، دستمال می‌خوای؟ آبجی، دستمال...', alternates: ['داداش، دستمال می‌خوای؟ آبجی، دستمال...'], activeAltIndex: 0 },
  { id: 'sb-10', type: 'action', text: 'برخی از رهگذران بی‌آنکه حتی یک بار به او نگاه کنند از کنارش رد می‌شوند؛ اما چند نفر می‌ایستند و از او دستمال می‌خرند.' },
  { id: 'sb-11', type: 'action', text: 'کمی جلوتر، سینا روی نیمکتی خالی می‌نشیند و جعبه را کنارش می‌گذارد. از جیب کاپشنش کاغذی مچاله بیرون می‌آورد و باز می‌کند. روی کاغذ تصویر یک گیتار الکتریک است؛ زیر آن ردیف به ردیف خانه‌های کوچکی کشیده شده. روی همه‌شان خط کشیده شده و تنها یکی خالی است.' },
  { id: 'sb-12', type: 'action', text: 'سینا نگاهی به جعبه‌ی کنارش می‌اندازد. لبخندی آرام و آسوده بر لبانش نقش می‌بندد. با اشتیاق به اطراف نگاه می‌کند، از جا بلند می‌شود و دوباره به فروش دستمال‌های داخل جعبه مشغول می‌شود.' },
  { id: 'sb-13', type: 'transition', text: 'برش همسان (مچ‌کات):' },
  { id: 'sb-14', type: 'scene', text: '۲. خارجی - پارک - غروب' },
  { id: 'sb-15', type: 'action', text: 'نمای نزدیک جعبه‌ی دستمال: دست سینا تا ته جعبه پایین می‌رود. نگاهی به داخل آن می‌اندازد. آخرین بسته دستمال کاغذی را برمی‌دارد و به دست زنی که روبه‌رویش ایستاده می‌دهد. اسکناس ده‌لیری را که زن دراز کرده می‌گیرد.' },
  { id: 'sb-16', type: 'action', text: 'جعبه‌ی خالی را تا می‌کند و روی زمین می‌گذارد. از جیب کاپشنش کاغذ مچاله‌ی طرح گیتار و یک خودکار بیرون می‌آورد و روی آخرین خانه‌ی باقی‌مانده هم خط می‌کشد.' },
  { id: 'sb-17', type: 'action', text: 'چند ثانیه به کاغذ خیره می‌شود. لبخندی عمیق و بی‌دغدغه روی صورتش می‌نشیند. جعبه‌ی تاشده را زیر بغلش می‌زند و به سمت خروجی پارک راه می‌افتد.' },
  { id: 'sb-18', type: 'action', text: 'جی‌کات (J-CUT): پیش از برش تصویر، صدای سینا شنیده می‌شود.' },
  { id: 'sb-19', type: 'character', text: 'سینا (صدای روی تصویر)' },
  { id: 'sb-20', type: 'dialogue', text: 'حدس بزن چی شده؟', alternates: ['حدس بزن چی شده؟'], activeAltIndex: 0 },
  { id: 'sb-21', type: 'character', text: 'سارا (پشت تلفن)' },
  { id: 'sb-22', type: 'parenthetical', text: '(با تعجب)' },
  { id: 'sb-23', type: 'dialogue', text: 'چی؟', alternates: ['چی؟'], activeAltIndex: 0 },
  { id: 'sb-24', type: 'scene', text: '۳. خارجی - خیابان - شب' },
  { id: 'sb-25', type: 'character', text: 'سینا' },
  { id: 'sb-26', type: 'parenthetical', text: '(با شادی و هیجان)' },
  { id: 'sb-27', type: 'dialogue', text: 'برات یه عکس فرستادم، اینو ببین!', alternates: ['برات یه عکس فرستادم، اینو ببین!'], activeAltIndex: 0 },
  { id: 'sb-28', type: 'action', text: 'سینا در پیاده‌روی شب قدم می‌زند؛ تلفن را به گوشش چسبانده است. روی شانه‌اش یک گیتار الکتریک داخل کاور دست‌دوم و در دست دیگرش یک جعبه‌ی کوچک آمپلی‌فایر است.' },
  { id: 'sb-29', type: 'character', text: 'سارا (پشت تلفن)' },
  { id: 'sb-30', type: 'dialogue', text: 'وای خدای من! باورم نمی‌شه! بالاخره تونستی بخریش سینا!', alternates: ['وای خدای من! باورم نمی‌شه! بالاخره تونستی بخریش سینا!'], activeAltIndex: 0 },
  { id: 'sb-31', type: 'character', text: 'سینا' },
  { id: 'sb-32', type: 'dialogue', text: 'خودمم هنوز باورم نمی‌شه.', alternates: ['خودمم هنوز باورم نمی‌شه.'], activeAltIndex: 0 },
  { id: 'sb-33', type: 'character', text: 'سارا (پشت تلفن)' },
  { id: 'sb-34', type: 'dialogue', text: 'ازت خیلی خوشحالم عزیزم!', alternates: ['ازت خیلی خوشحالم عزیزم!'], activeAltIndex: 0 },
  { id: 'sb-35', type: 'character', text: 'سینا' },
  { id: 'sb-36', type: 'dialogue', text: 'از وقتی بابام ورشکست شده اولین باره که این‌قدر خوشحال شدم. بعد از این همه ماه بالاخره بهش رسیدم.', alternates: ['از وقتی بابام ورشکست شده اولین باره که این‌قدر خوشحال شدم. بعد از این همه ماه بالاخره بهش رسیدم.'], activeAltIndex: 0 },
  { id: 'sb-37', type: 'character', text: 'سارا (پشت تلفن)' },
  { id: 'sb-38', type: 'parenthetical', text: '(آرام‌تر)' },
  { id: 'sb-39', type: 'dialogue', text: 'هنوز به مامانت نگفتی؟', alternates: ['هنوز به مامانت نگفتی؟'], activeAltIndex: 0 },
  { id: 'sb-40', type: 'character', text: 'سینا' },
  { id: 'sb-41', type: 'dialogue', text: 'نه هنوز... هفته‌ی پیش از وقتی بهش گفتم دارم پولامو جمع می‌کنم و یکی دو هفته‌ی دیگه گیتار می‌خرم، دیگه با هم حرف نزدیم.', alternates: ['نه هنوز... هفته‌ی پیش از وقتی بهش گفتم دارم پولامو جمع می‌کنم و یکی دو هفته‌ی دیگه گیتار می‌خرم، دیگه با هم حرف نزدیم.'], activeAltIndex: 0 },
  { id: 'sb-42', type: 'action', text: 'در حین راه رفتن و حرف زدن، حواس سینا لحظه‌ای پرت می‌شود؛ گیتار روی پشتش به تنه‌ی درخت کنار پیاده‌رو برخورد می‌کند. در حالی که به صحبت با سارا ادامه می‌دهد، با عجله گیتار را از شانه‌اش پایین می‌آورد، با نگرانی بررسی‌اش می‌کند؛ وقتی خیالش راحت می‌شود دوباره روی شانه‌اش می‌اندازد و به راهش ادامه می‌دهد.' },
  { id: 'sb-43', type: 'character', text: 'سینا (ادامه)' },
  { id: 'sb-44', type: 'dialogue', text: 'همیشه می‌گه پولاتو خرج چیزای الکی نکن.', alternates: ['همیشه می‌گه پولاتو خرج چیزای الکی نکن.'], activeAltIndex: 0 },
  { id: 'sb-45', type: 'character', text: 'سارا (پشت تلفن)' },
  { id: 'sb-46', type: 'parenthetical', text: '(با شوخی و کمی گلایه)' },
  { id: 'sb-47', type: 'dialogue', text: 'حالا که دیگه گیتارت رو خریدی، فردا خودت میای سر کلاس یا باز هم من به جات امضا بزنم؟', alternates: ['حالا که دیگه گیتارت رو خریدی، فردا خودت میای سر کلاس یا باز هم من به جات امضا بزنم؟'], activeAltIndex: 0 },
  { id: 'sb-48', type: 'character', text: 'سینا' },
  { id: 'sb-49', type: 'dialogue', text: 'نه، نمی‌تونم بیام. باید دستمالای توی دستم رو تموم کنم و دوباره جدید بخرم. تازه به مامانم هم هنوز نگفتم که این روزا دانشگاه نمی‌رم و تو به جای من امضا می‌زنی.', alternates: ['نه، نمی‌تونم بیام. باید دستمالای توی دستم رو تموم کنم و دوباره جدید بخرم. تازه به مامانم هم هنوز نگفتم که این روزا دانشگاه نمی‌رم و تو به جای من امضا می‌زنی.'], activeAltIndex: 0 },
  { id: 'sb-50', type: 'transition', text: 'برش:' },
  { id: 'sb-51', type: 'scene', text: '۴. داخلی - خانه - شب' },
  { id: 'sb-52', type: 'action', text: 'سینا در را باز می‌کند و وارد آپارتمان تاریک می‌شود. چراغ راهروی ورودی را روشن می‌کند و کفش‌هایش را کنار چهار جفت کفش دیگر درمی‌آورد. به سمت اتاقش می‌رود و در را پشت سرش می‌بندد.' },
  { id: 'sb-53', type: 'action', text: 'اتاق کوچک، به‌هم‌ریخته و در عین حال خالی و فقیرانه است: چند جعبه‌ی دستمال روی هم چیده شده، چند تکه لباس در گوشه‌ای جمع شده و یک تشک بی‌چارچوب که مستقیم روی زمین پهن شده است.' },
  { id: 'sb-54', type: 'action', text: 'سینا آمپلی‌فایر کوچکی را که خریده به پریز می‌زند؛ چراغ قرمزش روشن می‌شود. کابل گیتار را وصل می‌کند. همهمه و خش‌خش گوش‌خراشی در اتاق می‌پیچد.' },
  { id: 'sb-55', type: 'action', text: 'انگشتانش را روی سیم‌های ناکوک گیتار می‌کشد. این بار صدایی تیزتر و ناهنجارتر اتاق را پر می‌کند؛ اما او با لبخندی شاد ادامه می‌دهد.' },
  { id: 'sb-56', type: 'action', text: 'به دیوار تکیه می‌دهد و از گوشی قدیمی‌اش یک ویدیوی آموزشی در یوتیوب باز می‌کند. در حالی که غرق در دنیای گیتار شده و یک بار به صفحه‌ی گوشی و یک بار به سیم‌ها و فرت‌ها نگاه می‌کند، ضربه‌های محکمی به در کوبیده می‌شود.' },
  { id: 'sb-57', type: 'action', text: 'سینا در را باز می‌کند. هم‌خانه‌اش افه با لباس خانه، چهره‌ای خواب‌آلود و عصبانی و موهای ژولیده جلوی در ایستاده است.' },
  { id: 'sb-58', type: 'character', text: 'افه' },
  { id: 'sb-59', type: 'parenthetical', text: '(با عصبانیت)' },
  { id: 'sb-60', type: 'dialogue', text: 'این وقت شب این چه سروصداییه؟ فردا همه‌مون دانشگاه داریم. اینکه تو نمی‌ری دلیل نمی‌شه خونه رو بذاری رو سرمون!', alternates: ['این وقت شب این چه سروصداییه؟ فردا همه‌مون دانشگاه داریم. اینکه تو نمی‌ری دلیل نمی‌شه خونه رو بذاری رو سرمون!'], activeAltIndex: 0 },
  { id: 'sb-61', type: 'character', text: 'سینا' },
  { id: 'sb-62', type: 'parenthetical', text: '(با خجالت)' },
  { id: 'sb-63', type: 'dialogue', text: 'ببخشید، واقعاً خیلی معذرت می‌خوام.', alternates: ['ببخشید، واقعاً خیلی معذرت می‌خوام.'], activeAltIndex: 0 },
  { id: 'sb-64', type: 'character', text: 'افه' },
  { id: 'sb-65', type: 'parenthetical', text: '(در حالی که به اتاقش برمی‌گردد)' },
  { id: 'sb-66', type: 'dialogue', text: 'اگه تحمل زندگی تو خونه‌ی مشترک رو نداری، برو توی پارک زندگی کن!', alternates: ['اگه تحمل زندگی تو خونه‌ی مشترک رو نداری، برو توی پارک زندگی کن!'], activeAltIndex: 0 },
  { id: 'sb-67', type: 'action', text: 'سینا به زمین نگاه می‌کند، شانه‌هایش می‌افتد و نفس عمیقی بیرون می‌دهد. در اتاق را به آرامی می‌بندد. دوشاخه‌ی آمپلی‌فایر را از پریز می‌کشد؛ چراغ قرمز خاموش می‌شود. با قدم‌هایی سنگین روی تشک می‌نشیند و گوشی‌اش را برمی‌دارد تا به مادرش زنگ بزند.' },
  { id: 'sb-68', type: 'action', text: 'لحظه‌ای کوتاه مکث می‌کند.' },
  { id: 'sb-69', type: 'character', text: 'سینا' },
  { id: 'sb-70', type: 'dialogue', text: 'سلام مامان، حالت چطوره؟', alternates: ['سلام مامان، حالت چطوره؟'], activeAltIndex: 0 },
  { id: 'sb-71', type: 'character', text: 'مادر (پشت تلفن)' },
  { id: 'sb-72', type: 'dialogue', text: 'سلام، ممنون. تو چطوری؟', alternates: ['سلام، ممنون. تو چطوری؟'], activeAltIndex: 0 },
  { id: 'sb-73', type: 'character', text: 'سینا' },
  { id: 'sb-74', type: 'dialogue', text: 'مامان...', alternates: ['مامان...'], activeAltIndex: 0 },
  { id: 'sb-75', type: 'character', text: 'سینا' },
  { id: 'sb-76', type: 'dialogue', text: 'گیتار رو خریدم.', alternates: ['گیتار رو خریدم.'], activeAltIndex: 0 },
  { id: 'sb-77', type: 'character', text: 'مادر (پشت تلفن)' },
  { id: 'sb-78', type: 'parenthetical', text: '(با عصبانیت)' },
  { id: 'sb-79', type: 'dialogue', text: 'بالاخره کار خودتو کردی، نه؟ چند بار بهت گفتم پولاتو دور نریز؟ چند بار گفتم نگه دار، شاید یه جایی به دردت بخوره، دستتو بگیره؟', alternates: ['بالاخره کار خودتو کردی، نه؟ چند بار بهت گفتم پولاتو دور نریز؟ چند بار گفتم نگه دار، شاید یه جایی به دردت بخوره، دستتو بگیره؟'], activeAltIndex: 0 },
  { id: 'sb-80', type: 'action', text: 'چهره‌ی سینا لحظه‌به‌لحظه اندوهگین‌تر و شکسته‌تر می‌شود.' },
  { id: 'sb-81', type: 'character', text: 'سینا' },
  { id: 'sb-82', type: 'dialogue', text: 'آخه مامان...', alternates: ['آخه مامان...'], activeAltIndex: 0 },
  { id: 'sb-83', type: 'character', text: 'مادر (پشت تلفن)' },
  { id: 'sb-84', type: 'parenthetical', text: '(در حالی که حرفش را قطع می‌کند)' },
  { id: 'sb-85', type: 'dialogue', text: 'آخه و اما نداره! اینا چه فایده‌ای برات داره؟ بابات توی زندانه، اون‌وقت تو به جای اینکه دنبال یه کار درست و حسابی بگردی برای خودت گیتار خریدی؟', alternates: ['آخه و اما نداره! اینا چه فایده‌ای برات داره؟ بابات توی زندانه، اون‌وقت تو به جای اینکه دنبال یه کار درست و حسابی بگردی برای خودت گیتار خریدی؟'], activeAltIndex: 0 },
  { id: 'sb-86', type: 'character', text: 'سینا' },
  { id: 'sb-87', type: 'dialogue', text: 'چند بار بگم مامان، اینجا به من کار نمی‌دن! اگه بفهمن دیپورتم می‌کنن... تازه من گیتار رو دوست دارم، می‌خوام یاد بگیرم، می‌خوام خوب بزنم.', alternates: ['چند بار بگم مامان، اینجا به من کار نمی‌دن! اگه بفهمن دیپورتم می‌کنن... تازه من گیتار رو دوست دارم، می‌خوام یاد بگیرم، می‌خوام خوب بزنم.'], activeAltIndex: 0 },
  { id: 'sb-88', type: 'character', text: 'مادر (پشت تلفن)' },
  { id: 'sb-89', type: 'dialogue', text: 'الکی خیال‌پردازی نکن! هر چه زودتر اون گیتار رو بفروشی بهتره؛ وگرنه همین یه کم پولی هم که برات می‌فرستم دیگه نمی‌فرستم.', alternates: ['الکی خیال‌پردازی نکن! هر چه زودتر اون گیتار رو بفروشی بهتره؛ وگرنه همین یه کم پولی هم که برات می‌فرستم دیگه نمی‌فرستم.'], activeAltIndex: 0 },
  { id: 'sb-90', type: 'action', text: 'مادر گوشی را قطع می‌کند. چشم‌های سینا پر از اشک می‌شود. گوشی را به آرامی کنار تشک می‌گذارد. گیتار را به سینه‌اش می‌کشد، با اندوه چشم‌هایش را می‌بندد و گیتار را محکم در آغوش می‌گیرد.' },
  { id: 'sb-91', type: 'action', text: 'نمای دید پرنده از بالا: سینا تنها روی تشک در حالی که گیتار را در آغوش گرفته است.' },
  { id: 'sb-92', type: 'transition', text: 'برش:' },
  { id: 'sb-93', type: 'scene', text: '۵. داخلی - راهروی دانشگاه - بعدازظهر' },
  { id: 'sb-94', type: 'action', text: 'سارا (۲۲) با دفترش در دست در راهرو قدم می‌زند. تلفن داخل کیفش زنگ می‌خورد. به صفحه نگاه می‌کند، لبخند می‌زند و پاسخ می‌دهد.' },
  { id: 'sb-95', type: 'character', text: 'سارا' },
  { id: 'sb-96', type: 'dialogue', text: 'بله سینا؟', alternates: ['بله سینا؟'], activeAltIndex: 0 },
  { id: 'sb-97', type: 'character', text: 'سینا (پشت تلفن)' },
  { id: 'sb-98', type: 'dialogue', text: 'سلام. می‌دونم چند هفته است اصلاً همو ندیدیم... خیلی دلتنگتم. عصر بعد از دانشگاه بیام دنبالت؟ می‌ریم یه جایی.', alternates: ['سلام. می‌دونم چند هفته است اصلاً همو ندیدیم... خیلی دلتنگتم. عصر بعد از دانشگاه بیام دنبالت؟ می‌ریم یه جایی.'], activeAltIndex: 0 },
  { id: 'sb-99', type: 'character', text: 'سارا' },
  { id: 'sb-100', type: 'dialogue', text: 'باشه، ساعت شش کلاسام تموم می‌شه، منتظرت می‌مونم. الان خودت داری چی کار می‌کنی؟', alternates: ['باشه، ساعت شش کلاسام تموم می‌شه، منتظرت می‌مونم. الان خودت داری چی کار می‌کنی؟'], activeAltIndex: 0 },
  { id: 'sb-101', type: 'scene', text: '۶. خارجی - پارک - بعدازظهر' },
  { id: 'sb-102', type: 'action', text: 'سینا (۲۵) با جعبه‌ی دستمال — که آمپلی‌فایر کوچک هم داخل آن است — در بغل در پارک قدم می‌زند. با یک دست جعبه را نگه داشته و با دست دیگر تلفن را روی گوشش نگه می‌دارد.' },
  { id: 'sb-103', type: 'action', text: 'برش میانی (اینترکات): راهروی دانشگاه / پارک' },
  { id: 'sb-104', type: 'character', text: 'سینا' },
  { id: 'sb-105', type: 'dialogue', text: 'با آخرین پولی که دستم بود یه جعبه‌ی جدید دستمال خریدم، دارم می‌فروشمش. آمپلی‌فایر رو هم می‌رم همون‌جا که خریدم می‌فروشم؛ توی خونه نمی‌تونم ازش استفاده کنم. اصلاً اشتباه کردم خریدمش. با پولش هم دستمال بیشتری می‌خرم، هم امروز عصر ببرمت یه جایی.', alternates: ['با آخرین پولی که دستم بود یه جعبه‌ی جدید دستمال خریدم، دارم می‌فروشمش. آمپلی‌فایر رو هم می‌رم همون‌جا که خریدم می‌فروشم؛ توی خونه نمی‌تونم ازش استفاده کنم. اصلاً اشتباه کردم خریدمش. با پولش هم دستمال بیشتری می‌خرم، هم امروز عصر ببرمت یه جایی.'], activeAltIndex: 0 },
  { id: 'sb-106', type: 'character', text: 'سارا' },
  { id: 'sb-107', type: 'dialogue', text: 'آره، این‌جوری حداقل یه بخشی از پولت برمی‌گرده. باشه پس، عصر می‌بینمت. کلاسم داره شروع می‌شه، باید برم.', alternates: ['آره، این‌جوری حداقل یه بخشی از پولت برمی‌گرده. باشه پس، عصر می‌بینمت. کلاسم داره شروع می‌شه، باید برم.'], activeAltIndex: 0 },
  { id: 'sb-108', type: 'character', text: 'سینا' },
  { id: 'sb-109', type: 'dialogue', text: 'باشه عزیزم، عصر می‌بینمت.', alternates: ['باشه عزیزم، عصر می‌بینمت.'], activeAltIndex: 0 },
  { id: 'sb-110', type: 'action', text: 'پایان برش میانی - خارجی. پارک' },
  { id: 'sb-111', type: 'action', text: 'گوشی را قطع می‌کند و در جیبش می‌گذارد. کمی جلوتر جعبه‌ی دستمال و آمپلی‌فایر داخلش را روی یک نیمکت می‌گذارد؛ برای خرید یک بطری آب به سمت دکه‌ی کناری می‌رود.' },
  { id: 'sb-112', type: 'character', text: 'سینا' },
  { id: 'sb-113', type: 'dialogue', text: 'سلام داداش.', alternates: ['سلام داداش.'], activeAltIndex: 0 },
  { id: 'sb-114', type: 'character', text: 'فروشنده‌ی دکه' },
  { id: 'sb-115', type: 'dialogue', text: 'سلام سینا، چطوری؟', alternates: ['سلام سینا، چطوری؟'], activeAltIndex: 0 },
  { id: 'sb-116', type: 'character', text: 'سینا' },
  { id: 'sb-117', type: 'dialogue', text: 'شکر، خوبم.', alternates: ['شکر، خوبم.'], activeAltIndex: 0 },
  { id: 'sb-118', type: 'character', text: 'فروشنده‌ی دکه' },
  { id: 'sb-119', type: 'dialogue', text: 'امروز چند تا مأمور شهرداری این دوروبر دیدم، حواست باشه گیر نیفتی.', alternates: ['امروز چند تا مأمور شهرداری این دوروبر دیدم، حواست باشه گیر نیفتی.'], activeAltIndex: 0 },
  { id: 'sb-120', type: 'character', text: 'سینا' },
  { id: 'sb-121', type: 'dialogue', text: 'ممنون داداش، الان زود جمع می‌کنم.', alternates: ['ممنون داداش، الان زود جمع می‌کنم.'], activeAltIndex: 0 },
  { id: 'sb-122', type: 'action', text: 'در بطری را باز می‌کند و در حالی که آب می‌نوشد به سمت نیمکت راه می‌افتد؛ اما ناگهان سر جایش میخکوب می‌شود.' },
  { id: 'sb-123', type: 'action', text: 'بالای سر نیمکت، یک مأمور شهرداری در حال نگاه کردن به داخل جعبه است. مأمور آمپلی‌فایر را برمی‌دارد، بررسی‌اش می‌کند، دوباره داخل جعبه می‌گذارد و برای پیدا کردن صاحبش به اطراف نگاه می‌کند.' },
  { id: 'sb-124', type: 'action', text: 'سینا فوراً عقب می‌کشد، برای اینکه دیده نشود پشت تنه‌ی یک درخت پنهان می‌شود و با اضطراب از کنار درخت نگاه می‌کند.' },
  { id: 'sb-125', type: 'action', text: 'مأمور شهرداری وقتی کسی را نمی‌بیند جعبه‌ای را که دستمال‌ها و آمپلی‌فایر در آن است برمی‌دارد و دور می‌شود.' },
  { id: 'sb-126', type: 'action', text: 'سینا از پشت درخت بیرون می‌آید؛ پریشان و سراسیمه، بی‌آنکه بداند چه کند به اطراف نگاه می‌کند. دست‌هایش بی‌اختیار به سمت دهانش می‌رود؛ سپس روی زانوهایش می‌افتد. بطری از دستش سر می‌خورد، روی زمین می‌افتد و آب آن روی پیاده‌رو خالی می‌شود. بغض گلویش را می‌گیرد، چشم‌هایش پر از اشک می‌شود؛ همان‌جا روی زمین وا می‌رود و با حالی نزار به زمین خیره می‌شود.' },
  { id: 'sb-127', type: 'transition', text: 'برش:' },
  { id: 'sb-128', type: 'scene', text: '۷. خارجی - مقابل دانشگاه - عصر / شب' },
  { id: 'sb-129', type: 'action', text: 'هوا تاریک شده است. سارا کلافه و نگران یک ساعت است که جلوی در دانشگاه منتظر سینا ایستاده است. به صفحه‌ی گوشی‌اش نگاه می‌کند: ساعت ۱۹:۰۰ است.' },
  { id: 'sb-130', type: 'action', text: 'سینا دوان‌دوان نزدیک می‌شود؛ به نفس‌نفس افتاده است.' },
  { id: 'sb-131', type: 'character', text: 'سینا' },
  { id: 'sb-132', type: 'dialogue', text: 'ببخشید عزیزم...', alternates: ['ببخشید عزیزم...'], activeAltIndex: 0 },
  { id: 'sb-133', type: 'character', text: 'سارا' },
  { id: 'sb-134', type: 'dialogue', text: 'معلوم هست کجایی؟ یک ساعته اینجا منتظرتم!', alternates: ['معلوم هست کجایی؟ یک ساعته اینجا منتظرتم!'], activeAltIndex: 0 },
  { id: 'sb-135', type: 'character', text: 'سینا' },
  { id: 'sb-136', type: 'dialogue', text: 'جعبه‌ی دستمال و آمپلی‌فایر رو مأمورهای شهرداری گرفتن... همه‌ی سرمایه‌ام رو بردن، اصلاً حواسم سر جاش نبود...', alternates: ['جعبه‌ی دستمال و آمپلی‌فایر رو مأمورهای شهرداری گرفتن... همه‌ی سرمایه‌ام رو بردن، اصلاً حواسم سر جاش نبود...'], activeAltIndex: 0 },
  { id: 'sb-137', type: 'character', text: 'سارا' },
  { id: 'sb-138', type: 'parenthetical', text: '(سکوتی کوتاه؛ صدایش شکسته و خسته است)' },
  { id: 'sb-139', type: 'dialogue', text: 'خیلی ناراحت شدم سینا، واقعاً... اما موضوع فقط امروز نیست. هفته‌هاست روت رو ندیدم. فرستادن یه پیام دوثانیه‌ای این‌قدر سخت بود؟ یک ساعته توی تاریکی تک‌وتنها منتظرتم...', alternates: ['خیلی ناراحت شدم سینا، واقعاً... اما موضوع فقط امروز نیست. هفته‌هاست روت رو ندیدم. فرستادن یه پیام دوثانیه‌ای این‌قدر سخت بود؟ یک ساعته توی تاریکی تک‌وتنها منتظرتم...'], activeAltIndex: 0 },
  { id: 'sb-140', type: 'character', text: 'سینا' },
  { id: 'sb-141', type: 'dialogue', text: 'ببخشید توروخدا ببخش... واقعاً جبران می‌کنم.', alternates: ['ببخشید توروخدا ببخش... واقعاً جبران می‌کنم.'], activeAltIndex: 0 },
  { id: 'sb-142', type: 'character', text: 'سارا' },
  { id: 'sb-143', type: 'dialogue', text: 'لازم نکرده. من این همه مدت کنارت موندم، توی درسات کمکت کردم؛ اما دیگه نمی‌تونم.', alternates: ['لازم نکرده. من این همه مدت کنارت موندم، توی درسات کمکت کردم؛ اما دیگه نمی‌تونم.'], activeAltIndex: 0 },
  { id: 'sb-144', type: 'action', text: 'سارا از کنار سینا رد می‌شود و شروع به دور شدن می‌کند. سینا چند قدم دنبالش می‌رود.' },
  { id: 'sb-145', type: 'character', text: 'سینا' },
  { id: 'sb-146', type: 'dialogue', text: 'سارا، لطفاً وایسا! جبران می‌کنم...', alternates: ['سارا، لطفاً وایسا! جبران می‌کنم...'], activeAltIndex: 0 },
  { id: 'sb-147', type: 'action', text: 'سارا نمی‌ایستد؛ با عصبانیت برمی‌گردد و با صدای بلند فریاد می‌زند.' },
  { id: 'sb-148', type: 'character', text: 'سارا' },
  { id: 'sb-149', type: 'dialogue', text: 'دنبال من نیا!', alternates: ['دنبال من نیا!'], activeAltIndex: 0 },
  { id: 'sb-150', type: 'action', text: 'سینا آهسته می‌شود و می‌ایستد؛ همچنان به دور شدن سارا نگاه می‌کند. چشم‌هایش پر از اشک می‌شود.' },
  { id: 'sb-151', type: 'action', text: 'نمای باز: سینا در شب تاریک جلوی دانشگاه کاملاً تنهاست.' },
  { id: 'sb-152', type: 'transition', text: 'برش:' },
  { id: 'sb-153', type: 'scene', text: '۸. داخلی - خانه - شب' },
  { id: 'sb-154', type: 'action', text: 'سینا با چهره‌ای پریشان و حالی نزار به خانه برمی‌گردد؛ سرش پایین است و چشم‌هایش سرخ و اشک‌آلود. به آرامی وارد اتاقش می‌شود و روی تشک روی زمین می‌نشیند.' },
  { id: 'sb-155', type: 'action', text: 'گیتار را برمی‌دارد. چند لحظه به کابل آمپلی‌فایر که هنوز به گیتار وصل است نگاه می‌کند؛ سپس کابل را به آرامی از بدنه جدا می‌کند.' },
  { id: 'sb-156', type: 'action', text: 'چند نتی را که شب گذشته یاد گرفته بود به سختی و آهستگی می‌نوازد؛ صدا هنوز ناهنجار و خشک است. در گوشه‌ی اتاق جای خالی جعبه‌های دستمال به وضوح به چشم می‌خورد.' },
  { id: 'sb-157', type: 'action', text: 'ناگهان صفحه‌ی گوشی‌اش با یک پیام روشن می‌شود؛ پیام از مادرش است. بدون سلام دادن تنها پرسیده که آیا گیتار را فروخته یا نه.' },
  { id: 'sb-158', type: 'action', text: 'سینا به صفحه نگاه می‌کند، ابروهایش با درد در هم گره می‌خورد. بی‌آنکه جوابی بدهد گوشی را کنار می‌گذارد و شروع به تمرین گیتار می‌کند.' },
  { id: 'sb-159', type: 'action', text: 'ساعت اتاق ۲۱:۰۰ را نشان می‌دهد. در یک مونتاژ کوتاه عقربه‌های ساعت‌شمار و دقیقه‌شمار هر چند ثانیه یک بار یک ساعت جلو می‌روند.' },
  { id: 'sb-160', type: 'action', text: 'در سکوت اتاق تنها صدای خشک و ضعیف فلزی سیم‌ها به گوش می‌رسد. سینا با درماندگی و فشاری که دم‌به‌دم بیشتر می‌شود چنان محکم به سیم‌ها ضربه می‌زند که یکی از سیم‌های گیتار ناگهان پاره می‌شود.' },
  { id: 'sb-161', type: 'action', text: 'سینا دیگر طاقت نمی‌آورد. اشک‌ها از گونه‌هایش سرازیر می‌شود. روی تشک دراز می‌کشد و گیتار را به سینه‌اش می‌فشارد.' },
  { id: 'sb-162', type: 'action', text: 'عقربه‌های ساعت به ۷:۰۰ صبح می‌رسد و زنگ ساعت به صدا درمی‌آید.' },
  { id: 'sb-163', type: 'action', text: 'نمای دید پرنده از بالا: سینا که با گیتار در آغوشش خوابش برده بود چشم‌هایش را باز می‌کند و بیدار می‌شود.' },
  { id: 'sb-164', type: 'transition', text: 'برش:' },
  { id: 'sb-165', type: 'scene', text: '۹. داخلی - دستشویی - صبح' },
  { id: 'sb-166', type: 'action', text: 'سینا مشت‌مشت آب سرد به صورتش می‌پاشد. در حالی که شیر آب همچنان باز است چند لحظه سرش را پایین می‌اندازد و به زمین خیره می‌ماند.' },
  { id: 'sb-167', type: 'transition', text: 'برش:' },
  { id: 'sb-168', type: 'scene', text: '۱۰. داخلی - اتاق سینا - صبح' },
  { id: 'sb-169', type: 'action', text: 'سینا چند اسکناس مچاله و سکه‌ای را که در جیبش باقی مانده بیرون می‌آورد، جلویش پهن می‌کند و یکی‌یکی می‌شمارد. لحظه‌ای مکث می‌کند، ابروهایش را در هم می‌کشد و از اول شروع به شمردن می‌کند؛ این بار سریع‌تر است.' },
  { id: 'sb-170', type: 'transition', text: 'برش:' },
  { id: 'sb-171', type: 'scene', text: '۱۱. خارجی - مقابل دکه / عمده‌فروشی - صبح' },
  { id: 'sb-172', type: 'action', text: 'سینا جلوی پیشخوان کوچک مقابل یک عمده‌فروشی می‌ایستد. همان اسکناس‌های مچاله و سکه‌هایی را که کمی قبل شمرده بود روی پیشخوان می‌گذارد. مغازه‌دار به جای یک کارتن کامل تنها پنج بسته دستمال به او می‌دهد. سینا نگاهی کوتاه به یک مشت بسته‌ها می‌اندازد، آن‌ها را محکم در دست می‌گیرد و به سمت پارک برمی‌گردد.' },
  { id: 'sb-173', type: 'transition', text: 'برش:' },
  { id: 'sb-174', type: 'scene', text: '۱۲. خارجی - پارک - صبح' },
  { id: 'sb-175', type: 'action', text: 'سینا دوباره در پارک راه می‌رود؛ اما این بار جعبه‌ای در دست ندارد؛ تنها چند بسته دستمال کاغذی همراهش است. نسبت به قبل خیلی آهسته‌تر است و سرش پایین است؛ گه‌گاه به رهگذران دستمال تعارف می‌کند.' },
  { id: 'sb-176', type: 'scene', text: '۱۳. خارجی - خیابان (مقابل رستوران) - صبح' },
  { id: 'sb-177', type: 'action', text: 'جلوی شیشه‌ی یک رستوران می‌ایستد. از پشت شیشه با حسرت به آدم‌هایی نگاه می‌کند که داخل نشسته‌اند و غذای گرم می‌خورند. نگاهش را برمی‌گرداند و به راهش ادامه می‌دهد؛ تکه‌ای سیمیت را که در کیسه‌ی نایلونی توی جیبش گذاشته بیرون می‌آورد و شروع به خوردن می‌کند.' },
  { id: 'sb-178', type: 'action', text: 'مدتی بعد آخرین بسته دستمال را هم می‌فروشد و به سمت دانشگاه راه می‌افتد.' },
  { id: 'sb-179', type: 'scene', text: '۱۴. داخلی - کلاس درس - روز' },
  { id: 'sb-180', type: 'action', text: 'سینا در کلاس نشسته و زیرچشمی به سارا در آن سوی کلاس نگاه می‌کند. سارا هیچ توجهی به او نمی‌کند.' },
  { id: 'sb-181', type: 'action', text: 'سینا روی صندلی‌اش که صاف نشسته با چهره‌ای غمگین چشم به زمین دوخته است. همهمه‌ی کلاس محو می‌شود و به سکوتی سنگین تبدیل می‌گردد؛ تا زمانی که دانشجویی برگه‌ی حضور و غیاب را به سمتش دراز می‌کند.' },
  { id: 'sb-182', type: 'action', text: 'دوربین از روبه‌رو: سینا ناگهان به برگه‌ای که به سمتش دراز شده نگاه می‌کند، برگه را می‌گیرد، روی میز می‌گذارد و نامش را امضا می‌کند.' },
  { id: 'sb-183', type: 'scene', text: '۱۵. داخلی - راهروی دانشگاه - روز' },
  { id: 'sb-184', type: 'action', text: 'پس از پایان کلاس، در حالی که آهسته در راهروی دانشگاه قدم می‌زند چشمش به پوستر یک مسابقه‌ی استعدادیابی موسیقی می‌افتد که چهار ماه دیگر برگزار می‌شود. لحظه‌ای می‌ایستد، گوشی‌اش را درمی‌آورد و از پوستر عکس می‌گیرد. پس از مدتی طولانی، لبخندی کم‌رنگ و آرام گوشه‌ی لبش نقش می‌بندد.' },
  { id: 'sb-185', type: 'scene', text: '۱۶. داخلی / خارجی - دانشگاه، خیابان و خانه - روز و شب' },
  { id: 'sb-186', type: 'action', text: 'مونتاژ آغاز می‌شود:' },
  { id: 'sb-187', type: 'action', text: 'صبح‌ها سینا با کاپشن ضخیم زمستانی، شال‌گردن و دستکش‌هایش به دانشگاه می‌رود و با اشتیاق بیشتری در کلاس‌ها شرکت می‌کند.' },
  { id: 'sb-188', type: 'action', text: 'در زنگ‌های تفریح در حیاط دانشگاه تنها روی یک نیمکت می‌نشیند؛ از گوشی‌اش ویدیوهای آموزشی گیتار تماشا می‌کند و جایگیری انگشتان را بی‌صدا روی زانویش تمرین می‌کند؛ شال‌گردن و دستکش‌هایش دیگر تنش نیست.' },
  { id: 'sb-189', type: 'action', text: 'بعد از کلاس به پارک می‌رود و دستمال می‌فروشد؛ کاپشن ضخیمش جای خود را به یک ژاکت نازک داده است.' },
  { id: 'sb-190', type: 'action', text: 'یک شب در اتاقش، تنها با یک پلیور نازک، روی تشک نشسته و با صبر و دقت سیم پاره شده‌ی گیتارش را عوض می‌کند، دوباره می‌بندد و کوک می‌کند.' },
  { id: 'sb-191', type: 'action', text: 'شب‌ها وقتی به خانه برمی‌گردد ساعت‌ها روی سیم‌های بی‌صدای گیتارش بی‌صدا تمرین می‌کند.' },
  { id: 'sb-192', type: 'action', text: 'انگشتان سینا روی دسته‌ی گیتار به‌تدریج سریع‌تر و روان‌تر می‌شود؛ صدای خشک و فلزی سیم‌های بی‌صدا کم‌کم به ریتمی منظم و ملودی‌ای شفاف تبدیل می‌گردد. در همین حین موجودی دستمال‌هایش نیز بیشتر می‌شود: ابتدا پنج بسته در دستش، سپس دسته‌ای ده‌بسته‌ای و در پایان مونتاژ دوباره جعبه‌ای پر در بغلش دارد. دیگر اثری از لباس‌های ضخیم زمستانی بر تنش نیست؛ سینا حالا با لباس‌های نازک و سبک رفت‌وآمد می‌کند.' },
  { id: 'sb-193', type: 'action', text: 'مونتاژ پایان می‌یابد.' },
  { id: 'sb-194', type: 'scene', text: '۱۷. داخلی - سالن کنفرانس دانشگاه (سالن) - روز' },
  { id: 'sb-195', type: 'action', text: 'اعضای هیئت داوران در ردیف جلو نشسته‌اند و با یکدیگر صحبت می‌کنند؛ تماشاگران در ردیف‌های عقب منتظر شروع اجراها هستند. سارا همراه با چند نفر از دوستانش وارد سالن می‌شود و روی صندلی می‌نشیند.' },
  { id: 'sb-196', type: 'scene', text: '۱۸. داخلی - سالن کنفرانس دانشگاه (پشت صحنه) - روز' },
  { id: 'sb-197', type: 'action', text: 'در پشت صحنه سینا منتظر نوبتش است؛ کمی مضطرب است و نفس‌هایش سنگین. گوشی‌اش را از جیب درمی‌آورد، لحظه‌ای به صفحه نگاه می‌کند و به مادرش زنگ می‌زند.' },
  { id: 'sb-198', type: 'character', text: 'سینا' },
  { id: 'sb-199', type: 'dialogue', text: 'سلام مامان. توی یه مسابقه‌ی استعدادیابی شرکت کردم. چند دقیقه‌ی دیگه روی صحنه‌ام.', alternates: ['سلام مامان. توی یه مسابقه‌ی استعدادیابی شرکت کردم. چند دقیقه‌ی دیگه روی صحنه‌ام.'], activeAltIndex: 0 },
  { id: 'sb-200', type: 'action', text: 'مادرش در آن سوی خط دوباره با عصبانیت و صدایی رنجیده صدایش را بالا می‌برد.' },
  { id: 'sb-201', type: 'character', text: 'مادر (پشت تلفن)' },
  { id: 'sb-202', type: 'dialogue', text: 'تو هیچ‌وقت به حرف ما گوش ندادی! مگه بهت نگفتم بفروشش؟', alternates: ['تو هیچ‌وقت به حرف ما گوش ندادی! مگه بهت نگفتم بفروشش؟'], activeAltIndex: 0 },
  { id: 'sb-203', type: 'character', text: 'سینا' },
  { id: 'sb-204', type: 'parenthetical', text: '(آرام، بدون التماس و مصمم)' },
  { id: 'sb-205', type: 'dialogue', text: 'مامان... این بار برای اجازه گرفتن زنگ نزدم. فقط خواستم بدونی نوبت منه. خداحافظ.', alternates: ['مامان... این بار برای اجازه گرفتن زنگ نزدم. فقط خواستم بدونی نوبت منه. خداحافظ.'], activeAltIndex: 0 },
  { id: 'sb-206', type: 'action', text: 'سینا گوشی را قطع می‌کند و در جیبش می‌گذارد. نفس عمیقی می‌کشد، شانه‌هایش را صاف می‌کند و با نگاهی آرام و مصمم به سمت ورودی صحنه برمی‌گردد.' },
  { id: 'sb-207', type: 'action', text: 'مسئول صحنه نام نفر بعدی را صدا می‌زند: «سینا!»' },
  { id: 'sb-208', type: 'scene', text: '۱۹. داخلی - سالن کنفرانس دانشگاه (صحنه و سالن) - روز' },
  { id: 'sb-209', type: 'action', text: 'در سالن، سارا با شنیدن این نام تکان می‌خورد و با حیرت به صحنه خیره می‌شود.' },
  { id: 'sb-210', type: 'action', text: 'سینا با گیتار و کابل آمپلی‌فایر در دست با قدم‌هایی استوار روی صحنه می‌آید. نگاهش با نگاه سارا گره می‌خورد. سارا بی‌اختیار دست‌هایش را به سمت دهانش می‌برد؛ چشم‌هایش از حیرت و اندوه گرد می‌شود.' },
  { id: 'sb-211', type: 'action', text: 'سینا اما به آرامی نگاهش را از او می‌گیرد و به گیتارش می‌دوزد. کابل را به آمپلی‌فایر روی صحنه وصل می‌کند؛ چراغ آمپلی‌فایر روشن می‌شود.' },
  { id: 'sb-212', type: 'action', text: 'سینا چشم‌هایش را می‌بندد. سکوتی عمیق و سنگین سراسر سالن را فرا می‌گیرد. سینا برای اولین بار به سیم‌ها ضربه می‌زند؛ موجی گرم، پرقدرت و طنین‌انداز از آمپلی‌فایر بلند می‌شود و سکوت سالن را می‌شکافد.' },
  { id: 'sb-213', type: 'action', text: 'کاملاً بر گیتارش مسلط است؛ با چشمان بسته در حالی که سرش کمی رو به بالا خم شده می‌نوازد و لبخندی آرام و رها بر لبانش نقش می‌بندد.' },
  { id: 'sb-214', type: 'transition', text: 'سیاه شدن تصویر' },
  { id: 'sb-215', type: 'transition', text: 'پایان' }
];

const INITIAL_PROJECTS = [
  {
    id: 'simhaye-bisada-fa',
    title: 'سیم‌های بی‌صدا',
    author: 'Ali Elyasi & Erfan Shirazifard',
    director: 'Ali Elyasi & Erfan Shirazifard',
    dp: '',
    language: 'FA',
    customCategories: [],
    blocks: SIMHAYE_BISADA_BLOCKS,
    breakdownTags: [],
    shots: [],
    floorPlans: {},
    schedule: { items: [], boneyard: [], callSheets: {} },
    castDirectory: [],
    crewDirectory: [],
    takes: [],
    ditRolls: []
  },
  {
    id: 'demo-en-train',
    title: 'THE LAST TRAIN',
    author: 'Pixel Script Studio',
    director: 'A. Rostami',
    dp: 'M. Kaya',
    language: 'EN',
    customCategories: [],
    blocks: [
      { id: 'en-s1', type: 'scene', text: 'INT. SUBWAY PLATFORM - NIGHT' },
      {
        id: 'en-a1',
        type: 'action',
        text: 'Fluorescent lights flicker over wet concrete. ARYA (28), wearing a soaked navy trench coat, grips a worn leather suitcase. The departure board clicks to 11:58 PM.'
      },
      { id: 'en-c1', type: 'character', text: 'ARYA' },
      { id: 'en-p1', type: 'parenthetical', text: '(quietly, checking her watch)' },
      {
        id: 'en-d1',
        type: 'dialogue',
        text: "Two minutes left. If he doesn't show up now, I'm getting on that train alone.",
        alternates: [
          "Two minutes left. If he doesn't show up now, I'm getting on that train alone.",
          "Two minutes. One last chance, and then I'm gone for good."
        ],
        activeAltIndex: 0
      },
      {
        id: 'en-a2',
        type: 'action',
        text: 'A distant train horn echoes through the tunnel. Heavy footsteps splash across the platform. DANIEL (30) bursts through the turnstiles, out of breath, holding a crumpled envelope.'
      },
      {
        id: 'en-dual1',
        type: 'dual',
        left: {
          character: 'ARYA',
          parenthetical: '(stepping back)',
          dialogue: "You're too late, Daniel. The doors are already closing!"
        },
        right: {
          character: 'DANIEL',
          parenthetical: '(shouting over the horn)',
          dialogue: "Wait! Don't get on—read the letter first, please!"
        }
      },
      { id: 'en-t1', type: 'transition', text: 'CUT TO:' },
      { id: 'en-s2', type: 'scene', text: 'EXT. STATION ENTRANCE - NIGHT' },
      {
        id: 'en-a3',
        type: 'action',
        text: 'Rain pours under red neon signage. A vintage yellow taxi idles at the curb, wipers sweeping rhythmically. Daniel steps out into the rain, staring at the empty street.'
      },
      { id: 'en-s3', type: 'scene', text: 'INT. DINER BOOTH - DAY' },
      {
        id: 'en-a4',
        type: 'action',
        text: 'Warm morning sunlight cuts through steam rising from two porcelain coffee cups. Arya unfolds the crumpled envelope on the wooden table.'
      },
      { id: 'en-c2', type: 'character', text: 'ARYA' },
      {
        id: 'en-d2',
        type: 'dialogue',
        text: 'He really kept the ticket stub all these years.',
        alternates: ['He really kept the ticket stub all these years.'],
        activeAltIndex: 0
      }
    ],
    breakdownTags: [
      { id: 't-en-1', sceneId: 'en-s1', blockId: 'en-a1', text: 'ARYA', category: 'cast' },
      { id: 't-en-2', sceneId: 'en-s1', blockId: 'en-a1', text: 'navy trench coat', category: 'wardrobe' },
      { id: 't-en-3', sceneId: 'en-s1', blockId: 'en-a1', text: 'leather suitcase', category: 'props' },
      { id: 't-en-4', sceneId: 'en-s1', blockId: 'en-a2', text: 'DANIEL', category: 'cast' },
      { id: 't-en-5', sceneId: 'en-s1', blockId: 'en-a2', text: 'crumpled envelope', category: 'props' },
      { id: 't-en-6', sceneId: 'en-s1', blockId: 'en-a2', text: 'train horn', category: 'sound' },
      { id: 't-en-7', sceneId: 'en-s1', blockId: 'en-s1', text: 'SUBWAY PLATFORM', category: 'location' },
      { id: 't-en-8', sceneId: 'en-s2', blockId: 'en-a3', text: 'vintage yellow taxi', category: 'vehicles' },
      { id: 't-en-9', sceneId: 'en-s2', blockId: 'en-a3', text: 'DANIEL', category: 'cast' },
      { id: 't-en-10', sceneId: 'en-s3', blockId: 'en-a4', text: 'porcelain coffee cups', category: 'set_dressing' },
      { id: 't-en-11', sceneId: 'en-s3', blockId: 'en-a4', text: 'ARYA', category: 'cast' }
    ],
    shots: [
      {
        id: 'sh-en-1',
        sceneId: 'en-s1',
        shotNumber: '1A',
        isMaster: true,
        setupGroup: 'Setup A',
        size: 'WS',
        angle: 'Eye Level',
        movement: 'Dolly',
        lens: '24mm',
        audio: 'SYNC',
        durationSec: 6,
        linkedQuote: 'Fluorescent lights flicker over wet concrete. ARYA (28) grips a worn leather suitcase.',
        notes: 'Master establishing shot of empty wet platform; slow push-in toward Arya.',
        done: true,
        storyboard: SKETCH_PLATFORM,
        moodRefs: [
          { id: 'mr-1', src: MOOD_NOIR_BLUE, caption: 'Cold overhead fluorescent contrast', tag: 'Lighting Ref' },
          { id: 'mr-2', src: MOOD_RED_FLARE, caption: 'Distant train signal red flare', tag: 'Color Mood' }
        ]
      },
      {
        id: 'sh-en-2',
        sceneId: 'en-s1',
        shotNumber: '1B',
        isMaster: false,
        setupGroup: 'Setup A',
        size: 'Insert',
        angle: 'Overhead',
        movement: 'Static',
        lens: '85mm',
        audio: 'SYNC',
        durationSec: 3,
        linkedQuote: 'checking her watch',
        notes: 'Tight insert on wristwatch ticking to 11:58 PM as train rumble builds.',
        done: false,
        storyboard: SKETCH_CU_WATCH,
        moodRefs: [
          { id: 'mr-3', src: MOOD_NOIR_BLUE, caption: 'Shallow DOF metallic reflection', tag: 'Lens / DOF' }
        ]
      },
      {
        id: 'sh-en-3',
        sceneId: 'en-s1',
        shotNumber: '1C',
        isMaster: false,
        setupGroup: 'Setup B',
        size: 'OTS',
        angle: 'Eye Level',
        movement: 'Handheld',
        lens: '50mm',
        audio: 'SYNC',
        durationSec: 5,
        linkedQuote: "You're too late, Daniel. The doors are already closing!",
        notes: 'Over-the-shoulder from Daniel to Arya during simultaneous argument.',
        done: false,
        storyboard: SKETCH_OTS,
        moodRefs: [
          { id: 'mr-4', src: MOOD_RED_FLARE, caption: 'Urgent handheld energy', tag: 'Composition' }
        ]
      },
      {
        id: 'sh-en-4',
        sceneId: 'en-s2',
        shotNumber: '2A',
        isMaster: true,
        setupGroup: 'Setup A',
        size: 'WS',
        angle: 'Low',
        movement: 'Static',
        lens: '35mm',
        audio: 'MOS',
        durationSec: 5,
        linkedQuote: 'Rain pours under red neon signage.',
        notes: 'Low angle wet asphalt reflection of neon & idling taxi.',
        done: false,
        storyboard: null,
        moodRefs: [
          { id: 'mr-5', src: MOOD_RED_FLARE, caption: 'Wet neon street reflections', tag: 'Color Mood' }
        ]
      },
      {
        id: 'sh-en-5',
        sceneId: 'en-s3',
        shotNumber: '3A',
        isMaster: true,
        setupGroup: 'Setup A',
        size: 'MS',
        angle: 'Eye Level',
        movement: 'Static',
        lens: '50mm',
        audio: 'SYNC',
        durationSec: 6,
        linkedQuote: 'Arya unfolds the crumpled envelope on the wooden table.',
        notes: 'Warm morning tungsten + window backlight through coffee steam.',
        done: false,
        storyboard: null,
        moodRefs: [
          { id: 'mr-6', src: MOOD_WARM_DINER, caption: '3200K warm morning contrast', tag: 'Lighting Ref' }
        ]
      }
    ],
    floorPlans: {
      'en-s1': {
        showAxis: true,
        axis: { x1: 160, y1: 210, x2: 520, y2: 210 },
        items: [
          { id: 'fp-1', type: 'wall', label: 'Platform Wall', x: 340, y: 70, rotation: 0, scale: 2.8, color: '#CCAD8F' },
          { id: 'fp-2', type: 'actor', label: 'ARYA', x: 250, y: 210, rotation: 0, scale: 1, color: '#255C99' },
          { id: 'fp-3', type: 'actor', label: 'DANIEL', x: 440, y: 210, rotation: 180, scale: 1, color: '#B3001B' },
          { id: 'fp-4', type: 'camera', label: 'Cam A (1A)', x: 210, y: 340, rotation: -65, scale: 1, lens: '24mm', color: '#7EA3CC' },
          { id: 'fp-5', type: 'camera', label: 'Cam B (1C)', x: 470, y: 295, rotation: -145, scale: 1, lens: '50mm', color: '#CCAD8F' },
          { id: 'fp-6', type: 'light', label: 'Key 5600K', x: 140, y: 120, rotation: 40, scale: 1, kelvin: '5600K', color: '#7EA3CC' },
          { id: 'fp-7', type: 'light', label: 'Red Rim', x: 540, y: 130, rotation: 145, scale: 1, kelvin: 'Neon Red', color: '#B3001B' }
        ]
      }
    },
    schedule: {
      items: [
        { id: 'sch-day-1', type: 'day', dayNumber: 1, date: '2026-05-14' },
        { id: 'sch-s1', type: 'scene', sceneId: 'en-s1', isPlanB: false },
        { id: 'sch-ban-1', type: 'banner', label: 'MEAL BREAK (45 MIN)' },
        { id: 'sch-s2', type: 'scene', sceneId: 'en-s2', isPlanB: false },
        { id: 'sch-day-2', type: 'day', dayNumber: 2, date: '2026-05-15' },
        { id: 'sch-s3', type: 'scene', sceneId: 'en-s3', isPlanB: true }
      ],
      boneyard: [],
      callSheets: {
        1: {
          crewCall: '18:00',
          sunrise: '05:48',
          sunset: '20:14',
          weather: '14°C — Light Rain Expected',
          locationName: 'Central Metro Platform 4',
          locationAddress: '420 Station Blvd, Downtown',
          parking: 'Crew Lot B (Gate Code #4421)',
          hospital: 'City General ER — 1.2 km (Tel: 112)',
          notes: 'Bring rain gear & waterproof covers for camera carts. Quiet on platform during live announcements.'
        },
        2: {
          crewCall: '07:30',
          sunrise: '05:47',
          sunset: '20:15',
          weather: '19°C — Partly Cloudy',
          locationName: 'Golden Hour Diner',
          locationAddress: '88 Harbor Street',
          parking: 'Street parking on West Ave',
          hospital: 'St. Jude Medical — 0.9 km (Tel: 112)',
          notes: 'Cover set ready if rain continues.'
        }
      }
    },
    castDirectory: [
      { id: 'cd-1', castId: '1', character: 'ARYA', actor: 'Laleh Nouri', phone: '+90 555 010 1122', email: 'laleh@studio.com', callTime: '17:30', status: 'Confirmed' },
      { id: 'cd-2', castId: '2', character: 'DANIEL', actor: 'Emre Yilmaz', phone: '+90 555 010 3344', email: 'emre@studio.com', callTime: '18:30', status: 'Confirmed' }
    ],
    crewDirectory: [
      { id: 'cr-1', name: 'A. Rostami', role: 'Director', dept: 'Direction', phone: '+90 555 200 0001', email: 'dir@pixelscript.io', callTime: '18:00' },
      { id: 'cr-2', name: 'M. Kaya', role: 'Director of Photography', dept: 'Camera', phone: '+90 555 200 0002', email: 'dp@pixelscript.io', callTime: '18:00' },
      { id: 'cr-3', name: 'S. Demir', role: 'Sound Mixer', dept: 'Sound', phone: '+90 555 200 0003', email: 'sound@pixelscript.io', callTime: '18:00' }
    ],
    takes: [
      { id: 'tk-1', sceneId: 'en-s1', shotId: 'sh-en-1', shotNumber: '1A', roll: 'A001', take: 1, tc: '19:14:22:08', lens: '24mm', audio: 'SYNC', status: 'NG', circled: false, note: 'Focus soft at end of dolly' },
      { id: 'tk-2', sceneId: 'en-s1', shotId: 'sh-en-1', shotNumber: '1A', roll: 'A001', take: 2, tc: '19:19:05:14', lens: '24mm', audio: 'SYNC', status: 'GOOD', circled: true, note: 'Great performance & timing!' }
    ],
    ditRolls: [
      { id: 'roll-1', roll: 'A001', driveA: true, driveB: true, verified: true, notes: '24GB ProRes 422 HQ' },
      { id: 'roll-2', roll: 'A002', driveA: true, driveB: false, verified: false, notes: 'Currently shooting' }
    ]
  }
];

// ============================================================================
// PARSING, AUDIT & SCHEDULE HELPERS
// ============================================================================

function parseSlugline(heading = '') {
  const h = heading.trim().replace(/^[0-9۰-۹]+[.\-\s]+/, '');
  let intExt = 'INT';
  if (/^(INT\s*\/\s*EXT|I\/E|İÇ\s*\/\s*DIŞ|داخلی\s*\/\s*خارجی)/i.test(h)) intExt = 'INT/EXT';
  else if (/^(EXT\.?|DIŞ\.?|خارجی)/i.test(h)) intExt = 'EXT';
  else if (/^(INT\.?|İÇ\.?|داخلی)/i.test(h)) intExt = 'INT';

  let dayNight = 'DAY';
  if (/(NIGHT|GECE|شب)/i.test(h)) dayNight = 'NIGHT';
  else if (/(DUSK|DAWN|SUNSET|غروب|سپیده‌دم)/i.test(h)) dayNight = 'NIGHT';

  const location =
    h
      .replace(/^(INT\s*\/\s*EXT\.?|INT\.?|EXT\.?|İÇ\s*\/\s*DIŞ\.?|İÇ\.?|DIŞ\.?|داخلی\s*\/\s*خارجی\.?|داخلی\.?|خارجی\.?)[\s.\-]*/i, '')
      .split('-')[0]
      ?.trim() || 'UNSPECIFIED LOCATION';

  return { intExt, dayNight, location };
}

function formatEighths(eighths) {
  const e = Math.max(1, Math.round(eighths));
  const whole = Math.floor(e / 8);
  const rem = e % 8;
  if (whole > 0 && rem > 0) return `${whole} ${rem}/8`;
  if (whole > 0) return `${whole}`;
  return `${rem}/8`;
}

function extractScenes(blocks = []) {
  const scenes = [];
  let current = null;
  blocks.forEach((b) => {
    if (b.type === 'scene') {
      const meta = parseSlugline(b.text || '');
      current = {
        id: b.id,
        number: scenes.length + 1,
        heading: b.text || 'UNTITLED SCENE',
        ...meta,
        blocks: [b],
        charCount: (b.text || '').length
      };
      scenes.push(current);
    } else if (current) {
      current.blocks.push(b);
      if (b.type === 'dual') {
        current.charCount +=
          (b.left?.character?.length || 0) +
          (b.left?.dialogue?.length || 0) +
          (b.right?.character?.length || 0) +
          (b.right?.dialogue?.length || 0);
      } else {
        current.charCount += (b.text || '').length;
      }
    }
  });

  return scenes.map((s) => {
    const eighths = Math.max(1, Math.round(s.charCount / 210));
    return { ...s, eighths, lengthLabel: `${formatEighths(eighths)} pgs` };
  });
}

function extractCharacters(blocks = []) {
  const set = new Set();
  blocks.forEach((b) => {
    if (b.type === 'character' && b.text?.trim()) set.add(b.text.trim());
    if (b.type === 'dual') {
      if (b.left?.character?.trim()) set.add(b.left.character.trim());
      if (b.right?.character?.trim()) set.add(b.right.character.trim());
    }
  });
  return Array.from(set);
}

function getNextBlockType(currentType) {
  switch (currentType) {
    case 'scene': return 'action';
    case 'action': return 'action';
    case 'character': return 'dialogue';
    case 'parenthetical': return 'dialogue';
    case 'dialogue': return 'action';
    case 'transition': return 'scene';
    default: return 'action';
  }
}

function exportFountainText(project) {
  let out = `Title: ${project.title}\nAuthor: ${project.author || 'Pixel Script'}\n\n`;
  project.blocks.forEach((b) => {
    if (b.type === 'scene') out += `\n${b.text.toUpperCase()}\n\n`;
    else if (b.type === 'action') out += `${b.text}\n\n`;
    else if (b.type === 'character') out += `${b.text.toUpperCase()}\n`;
    else if (b.type === 'parenthetical') out += `${b.text}\n`;
    else if (b.type === 'dialogue') out += `${b.text}\n\n`;
    else if (b.type === 'transition') out += `> ${b.text.toUpperCase()}\n\n`;
    else if (b.type === 'dual') {
      out += `${(b.left?.character || '').toUpperCase()}\n${b.left?.parenthetical ? b.left.parenthetical + '\n' : ''}${b.left?.dialogue || ''}\n\n`;
      out += `${(b.right?.character || '').toUpperCase()} ^\n${b.right?.parenthetical ? b.right.parenthetical + '\n' : ''}${b.right?.dialogue || ''}\n\n`;
    }
  });
  return out;
}

function runScriptAudit(blocks) {
  const issues = [];
  const charCounts = {};
  blocks.forEach((b, i) => {
    if (b.type === 'scene') {
      const t = (b.text || '').trim().replace(/^[0-9۰-۹]+[.\-\s]+/, '');
      if (!/^(INT|EXT|INT\s*\/\s*EXT|İÇ|DIŞ|داخلی|خارجی)/i.test(t)) {
        issues.push({ type: 'slugline', severity: 'warn', blockId: b.id, msg: `Scene heading missing INT./EXT. prefix: "${b.text || '(empty)'}"` });
      }
      if (!/(DAY|NIGHT|DUSK|DAWN|CONTINUOUS|GÜN|GECE|روز|شب|غروب|صبح|بعدازظهر|عصر|ادامه)/i.test(t)) {
        issues.push({ type: 'time', severity: 'warn', blockId: b.id, msg: `Scene heading missing DAY/NIGHT indicator: "${b.text || '(empty)'}"` });
      }
    }
    if (b.type === 'character') {
      const name = (b.text || '').trim();
      if (name) charCounts[name] = (charCounts[name] || 0) + 1;
      const next = blocks[i + 1];
      if (!next || (next.type !== 'dialogue' && next.type !== 'parenthetical')) {
        issues.push({ type: 'empty_dialogue', severity: 'error', blockId: b.id, msg: `Character cue "${name || '(empty)'}" has no following dialogue.` });
      }
    }
  });

  // Potential duplicate character names (case-insensitive or 1-char typo)
  const names = Object.keys(charCounts);
  const duplicates = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const a = names[i].toLowerCase();
      const b = names[j].toLowerCase();
      if (a === b || (Math.abs(a.length - b.length) <= 1 && (a.startsWith(b.slice(0, 3)) || b.startsWith(a.slice(0, 3))))) {
        duplicates.push([names[i], names[j]]);
      }
    }
  }
  return { issues, duplicates };
}

function getStripStyle(intExt, dayNight) {
  if (intExt === 'EXT' && dayNight === 'DAY') return { bg: '#E8C56B', text: '#1A1A1A', badge: 'rgba(0,0,0,0.12)' };
  if (intExt === 'INT' && dayNight === 'NIGHT') return { bg: '#255C99', text: '#FFFFFF', badge: 'rgba(255,255,255,0.16)' };
  if (intExt === 'EXT' && dayNight === 'NIGHT') return { bg: '#1F5C52', text: '#FFFFFF', badge: 'rgba(255,255,255,0.16)' };
  return { bg: '#EDE6D6', text: '#1A1A1A', badge: 'rgba(0,0,0,0.1)' }; // INT / DAY default
}

// ============================================================================
// SUB-COMPONENT: AUTO-GROWING TEXTAREA
// ============================================================================

function AutoTextarea({ value, onChange, onKeyDown, onFocus, onMouseUp, placeholder, className, style, dir, inputRef }) {
  const localRef = useRef(null);
  const ref = inputRef || localRef;

  const adjustHeight = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [ref]);

  useEffect(() => {
    adjustHeight();
    const el = ref.current;
    if (!el) return;

    // Recalculate after web fonts (e.g. Vazirmatn) finish loading or container resizes
    let mounted = true;
    document.fonts?.ready?.then(() => {
      if (mounted) adjustHeight();
    });

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => adjustHeight()) : null;
    ro?.observe(el);

    return () => {
      mounted = false;
      ro?.disconnect();
    };
  }, [value, adjustHeight, ref]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onMouseUp={onMouseUp}
      placeholder={placeholder}
      dir={dir}
      style={style}
      className={`block w-full resize-none overflow-hidden bg-transparent outline-none ${className || ''}`}
    />
  );
}

// ============================================================================
// SUB-COMPONENT: 16:9 QUICK SKETCH STORYBOARD MODAL
// ============================================================================

function QuickSketchModal({ initialImage, shotNumber, onSave, onClose }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#181818');
  const [brushSize, setBrushSize] = useState(3);
  const [isEraser, setIsEraser] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [history, setHistory] = useState([]);

  const W = 640;
  const H = 360;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#F5F1E8';
    ctx.fillRect(0, 0, W, H);
    if (initialImage) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, W, H);
        setHistory([canvas.toDataURL('image/png')]);
      };
      img.src = initialImage;
    } else {
      setHistory([canvas.toDataURL('image/png')]);
    }
  }, [initialImage]);

  const getCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: ((cx - rect.left) / rect.width) * W, y: ((cy - rect.top) / rect.height) * H };
  };

  const startDraw = (e) => {
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isEraser ? '#F5F1E8' : color;
    ctx.lineWidth = isEraser ? brushSize * 3.5 : brushSize;
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setHistory((prev) => [...prev.slice(-15), canvasRef.current.toDataURL('image/png')]);
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    const nextStack = history.slice(0, -1);
    const img = new Image();
    img.onload = () => {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(img, 0, 0, W, H);
      setHistory(nextStack);
    };
    img.src = nextStack[nextStack.length - 1];
  };

  const handleClear = () => {
    const ctx = canvasRef.current.getContext('2d');
    ctx.fillStyle = '#F5F1E8';
    ctx.fillRect(0, 0, W, H);
    setHistory((prev) => [...prev, canvasRef.current.toDataURL('image/png')]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <div className="w-full max-w-3xl rounded-xl border border-[#333333] bg-[#262626] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#333333] bg-[#1A1A1A] px-5 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Pencil className="w-4 h-4 text-[#CCAD8F]" />
            <span>Storyboard Sketch Studio — <span className="text-[#CCAD8F]">Shot {shotNumber}</span></span>
          </div>
          <button onClick={onClose} className="rounded p-1 text-[#9E9B95] hover:text-white"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#333333] bg-[#262626] px-5 py-2.5">
          <div className="flex items-center gap-2">
            {['#181818', '#B3001B', '#255C99', '#CCAD8F'].map((hex) => (
              <button
                key={hex}
                onClick={() => { setColor(hex); setIsEraser(false); }}
                className={`h-6 w-6 rounded-full border-2 ${!isEraser && color === hex ? 'border-white scale-110' : 'border-white/20'}`}
                style={{ backgroundColor: hex }}
              />
            ))}
            <button
              onClick={() => setIsEraser(!isEraser)}
              className={`ml-1 flex items-center gap-1 rounded px-2.5 py-1 text-xs ${isEraser ? 'bg-[#B3001B] text-white' : 'bg-[#1A1A1A] text-[#EAE6DF]'}`}
            >
              <Eraser className="w-3.5 h-3.5" /> Eraser
            </button>
            <input type="range" min="1" max="12" value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} className="w-20 accent-[#255C99]" />
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowGrid(!showGrid)} className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs ${showGrid ? 'bg-[#255C99] text-white' : 'bg-[#1A1A1A] text-[#9E9B95]'}`}>
              <Grid className="w-3.5 h-3.5" /> Rule of Thirds
            </button>
            <button onClick={handleUndo} disabled={history.length <= 1} className="flex items-center gap-1 rounded bg-[#1A1A1A] px-2.5 py-1 text-xs disabled:opacity-40">
              <Undo2 className="w-3.5 h-3.5" /> Undo
            </button>
            <button onClick={handleClear} className="rounded bg-[#1A1A1A] px-2.5 py-1 text-xs text-[#9E9B95] hover:text-white">Clear</button>
          </div>
        </div>

        <div className="bg-[#141414] p-5 flex justify-center">
          <div className="relative w-full max-w-[640px] aspect-video rounded-lg overflow-hidden border border-[#CCAD8F]/30 select-none">
            <canvas
              ref={canvasRef}
              width={W}
              height={H}
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={endDraw}
              className="w-full h-full cursor-crosshair touch-none block"
            />
            {showGrid && (
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute left-1/3 top-0 bottom-0 w-px bg-[#255C99]/30" />
                <div className="absolute left-2/3 top-0 bottom-0 w-px bg-[#255C99]/30" />
                <div className="absolute top-1/3 left-0 right-0 h-px bg-[#255C99]/30" />
                <div className="absolute top-2/3 left-0 right-0 h-px bg-[#255C99]/30" />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#333333] bg-[#1A1A1A] px-5 py-3">
          <span className="text-[11px] text-[#9E9B95]">Red = Camera Movement • Blue = Actor Blocking</span>
          <div className="flex gap-2">
            <button onClick={onClose} className="rounded-lg px-4 py-1.5 text-xs text-[#9E9B95] hover:text-white">Cancel</button>
            <button onClick={() => onSave(canvasRef.current.toDataURL('image/png'))} className="rounded-lg bg-[#B3001B] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#cc001f]">Save Sketch</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENT: PER-SHOT MOODBOARD LIGHTBOX MODAL
// ============================================================================

function ShotMoodLightbox({ shot, onAddMoodFiles, onAddMoodUrl, onUpdateMoodRef, onDeleteMoodRef, onClose }) {
  const [urlInput, setUrlInput] = useState('');
  const [tagInput, setTagInput] = useState('Lighting Ref');

  const handleUrlSubmit = () => {
    if (!urlInput.trim()) return;
    onAddMoodUrl(shot.id, urlInput.trim(), tagInput);
    setUrlInput('');
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-xl border border-[#333333] bg-[#1A1A1A] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[#333333] bg-[#262626] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="rounded bg-[#B3001B] px-2 py-0.5 text-xs font-bold text-white">SHOT {shot.shotNumber}</span>
            <h3 className="text-sm font-semibold text-[#EAE6DF]">
              Shot Visual Moodboard & Inspiration ({(shot.moodRefs || []).length} refs)
            </h3>
            <span className="hidden sm:inline text-xs text-[#7EA3CC]">{shot.size} • {shot.lens} • {shot.movement}</span>
          </div>
          <button onClick={onClose} className="rounded p-1.5 text-[#9E9B95] hover:bg-[#333333] hover:text-white"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Top: Add More Mood Refs Bar */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#333333] bg-[#262626] p-3">
            <label className="cursor-pointer flex items-center gap-1.5 rounded-lg bg-[#B3001B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#cc001f]">
              <Upload className="w-3.5 h-3.5" /> Upload Multiple Images
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => onAddMoodFiles(shot.id, e.target.files)}
                className="hidden"
              />
            </label>
            <div className="flex flex-1 min-w-[220px] items-center gap-1.5">
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
                placeholder="Or paste inspiration image URL..."
                className="flex-1 rounded-lg bg-[#141414] border border-[#333333] px-3 py-1.5 text-xs text-[#EAE6DF] outline-none focus:border-[#255C99]"
              />
              <select
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                className="rounded-lg bg-[#141414] border border-[#333333] px-2 py-1.5 text-xs text-[#CCAD8F] outline-none"
              >
                {MOOD_TAG_PRESETS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <button onClick={handleUrlSubmit} className="rounded-lg bg-[#255C99] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2f6eb5]">
                Add URL
              </button>
            </div>
          </div>

          {/* Grid: Storyboard Frame + All Mood Inspiration References */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Primary Storyboard Card */}
            <div className="rounded-xl border border-[#CCAD8F]/40 bg-[#262626] overflow-hidden flex flex-col">
              <div className="aspect-video bg-[#141414] flex items-center justify-center relative">
                {shot.storyboard ? (
                  <img src={shot.storyboard} alt="Storyboard" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs text-[#9E9B95]">No Storyboard Sketch</span>
                )}
                <span className="absolute top-2 left-2 rounded bg-[#CCAD8F] px-2 py-0.5 text-[10px] font-bold text-[#1A1A1A]">
                  STORYBOARD
                </span>
              </div>
              <div className="p-3 text-xs text-[#EAE6DF]/90" dir="auto">
                {shot.notes || 'No shot description yet.'}
              </div>
            </div>

            {/* Inspiration Reference Images */}
            {(shot.moodRefs || []).map((ref) => (
              <div key={ref.id} className="rounded-xl border border-[#333333] bg-[#262626] overflow-hidden flex flex-col">
                <div className="aspect-video bg-[#141414] relative group">
                  <img src={ref.src} alt={ref.caption} className="w-full h-full object-cover" />
                  <button
                    onClick={() => onDeleteMoodRef(shot.id, ref.id)}
                    className="absolute top-2 right-2 rounded-md bg-black/75 p-1.5 text-white opacity-0 group-hover:opacity-100 hover:bg-[#B3001B] transition"
                    title="Remove reference"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-2.5 space-y-2">
                  <select
                    value={ref.tag || 'Lighting Ref'}
                    onChange={(e) => onUpdateMoodRef(shot.id, ref.id, 'tag', e.target.value)}
                    className="rounded bg-[#141414] border border-[#333333] px-2 py-0.5 text-[10px] font-semibold text-[#7EA3CC] outline-none"
                  >
                    {MOOD_TAG_PRESETS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <input
                    type="text"
                    value={ref.caption || ''}
                    onChange={(e) => onUpdateMoodRef(shot.id, ref.id, 'caption', e.target.value)}
                    placeholder="Add mood / lighting note..."
                    dir="auto"
                    className="w-full rounded bg-[#141414] border border-[#333333] px-2.5 py-1 text-xs text-[#EAE6DF] outline-none focus:border-[#255C99]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENT: INTERACTIVE OVERHEAD FLOOR PLAN & BLOCKING DIAGRAM
// ============================================================================

function FloorPlanWorkspace({ scene, characters, floorPlan, onUpdateFloorPlan }) {
  const svgRef = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const [dragging, setDragging] = useState(null); // { mode: 'item' | 'axis1' | 'axis2', id, ox, oy }
  const [gridSnap, setGridSnap] = useState(true);

  const plan = floorPlan || {
    showAxis: false,
    axis: { x1: 160, y1: 220, x2: 520, y2: 220 },
    items: []
  };

  const selectedItem = plan.items.find((it) => it.id === selectedId);

  const updateItems = (nextItems) => onUpdateFloorPlan({ ...plan, items: nextItems });

  const addItem = (type, overrides = {}) => {
    const item = {
      id: uid(),
      type,
      label: overrides.label || type.toUpperCase(),
      x: 340 + Math.round((Math.random() - 0.5) * 80),
      y: 220 + Math.round((Math.random() - 0.5) * 60),
      rotation: 0,
      scale: type === 'wall' ? 2.2 : 1,
      lens: type === 'camera' ? '35mm' : undefined,
      kelvin: type === 'light' ? '5600K' : undefined,
      color:
        overrides.color ||
        (type === 'camera' ? '#7EA3CC' : type === 'light' ? '#CCAD8F' : type === 'actor' ? '#255C99' : '#CCAD8F'),
      ...overrides
    };
    updateItems([...plan.items, item]);
    setSelectedId(item.id);
  };

  const updateSelected = (field, val) => {
    if (!selectedId) return;
    updateItems(plan.items.map((it) => (it.id === selectedId ? { ...it, [field]: val } : it)));
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    updateItems(plan.items.filter((it) => it.id !== selectedId));
    setSelectedId(null);
  };

  const getSvgCoords = (e) => {
    const rect = svgRef.current.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((cx - rect.left) / rect.width) * 720,
      y: ((cy - rect.top) / rect.height) * 440
    };
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    const pt = getSvgCoords(e);
    const snap = (v) => (gridSnap ? Math.round(v / 10) * 10 : Math.round(v));
    if (dragging.mode === 'item') {
      const nx = Math.max(20, Math.min(700, snap(pt.x - dragging.ox)));
      const ny = Math.max(20, Math.min(420, snap(pt.y - dragging.oy)));
      updateItems(plan.items.map((it) => (it.id === dragging.id ? { ...it, x: nx, y: ny } : it)));
    } else if (dragging.mode === 'axis1') {
      onUpdateFloorPlan({ ...plan, axis: { ...plan.axis, x1: snap(pt.x), y1: snap(pt.y) } });
    } else if (dragging.mode === 'axis2') {
      onUpdateFloorPlan({ ...plan, axis: { ...plan.axis, x2: snap(pt.x), y2: snap(pt.y) } });
    }
  };

  const exportFloorPlanPng = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 1440;
      c.height = 880;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#141414';
      ctx.fillRect(0, 0, 1440, 880);
      ctx.drawImage(img, 0, 0, 1440, 880);
      const a = document.createElement('a');
      a.href = c.toDataURL('image/png');
      a.download = `floorplan-scene-${scene?.number || 1}.png`;
      a.click();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
  };

  const getFovSpread = (lens) => {
    const mm = parseFloat(String(lens || '35'));
    if (!isNaN(mm) && mm > 0) {
      return Math.round(Math.max(8, Math.min(78, 1400 / mm)));
    }
    return 40;
  };

  const getLightColor = (kelvin) => {
    if (kelvin === '3200K') return '#FFB86C';
    if (kelvin === 'Neon Red') return '#B3001B';
    if (kelvin === 'Cyan') return '#4DD0E1';
    return '#7EA3CC';
  };

  return (
    <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
      {/* Left Element Palette */}
      <aside className="w-full lg:w-60 border-b lg:border-b-0 lg:border-r border-[#333333] bg-[#1A1A1A] p-3 overflow-y-auto space-y-4">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#CCAD8F] mb-2">Architecture & Props</div>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { type: 'wall', label: 'Wall' },
              { type: 'door', label: 'Door' },
              { type: 'window', label: 'Window' },
              { type: 'table', label: 'Table' },
              { type: 'chair', label: 'Chair' },
              { type: 'car', label: 'Car / Prop' }
            ].map((el) => (
              <button
                key={el.type}
                onClick={() => addItem(el.type, { label: el.label })}
                className="rounded-md bg-[#262626] border border-[#333333] px-2 py-1.5 text-[11px] text-[#EAE6DF] hover:border-[#CCAD8F]/50 text-left"
              >
                + {el.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#7EA3CC] mb-2">Cast / Blocking</div>
          <div className="flex flex-wrap gap-1.5">
            {(characters.length > 0 ? characters.slice(0, 6) : ['Actor A', 'Actor B']).map((ch) => (
              <button
                key={ch}
                onClick={() => addItem('actor', { label: ch, color: '#255C99' })}
                className="rounded-md bg-[#255C99]/25 border border-[#255C99]/50 px-2 py-1 text-[11px] text-[#EAE6DF] hover:bg-[#255C99]"
                dir="auto"
              >
                + {ch}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#EAE6DF] mb-2">Cameras & Lights</div>
          <div className="grid grid-cols-2 gap-1.5">
            <button onClick={() => addItem('camera', { label: 'Cam A', lens: '35mm' })} className="flex items-center gap-1 rounded-md bg-[#262626] border border-[#7EA3CC]/40 px-2 py-1.5 text-[11px] text-[#7EA3CC] hover:bg-[#303030]">
              <Camera className="w-3 h-3" /> Camera
            </button>
            <button onClick={() => addItem('light', { label: 'Key Light', kelvin: '5600K' })} className="flex items-center gap-1 rounded-md bg-[#262626] border border-[#CCAD8F]/40 px-2 py-1.5 text-[11px] text-[#CCAD8F] hover:bg-[#303030]">
              <Lightbulb className="w-3 h-3" /> Key Light
            </button>
            <button onClick={() => addItem('light', { label: 'Warm 3200K', kelvin: '3200K' })} className="rounded-md bg-[#262626] border border-[#333333] px-2 py-1.5 text-[11px] text-[#EAE6DF] hover:bg-[#303030]">
              + Tungsten
            </button>
            <button onClick={() => addItem('flag', { label: 'Neg Flag' })} className="rounded-md bg-[#262626] border border-[#333333] px-2 py-1.5 text-[11px] text-[#EAE6DF] hover:bg-[#303030]">
              + Neg Flag
            </button>
          </div>
        </div>

        <div className="pt-2 border-t border-[#333333] space-y-2">
          <button
            onClick={() => onUpdateFloorPlan({ ...plan, showAxis: !plan.showAxis })}
            className={`w-full flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium border transition ${
              plan.showAxis ? 'bg-[#B3001B]/25 border-[#B3001B] text-white' : 'bg-[#262626] border-[#333333] text-[#9E9B95]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" /> 180° Line of Action
          </button>
          <div className="flex gap-1.5">
            <button
              onClick={() => setGridSnap(!gridSnap)}
              className={`flex-1 rounded-lg py-1.5 text-[11px] border ${gridSnap ? 'bg-[#255C99]/30 border-[#255C99] text-white' : 'bg-[#262626] border-[#333333] text-[#9E9B95]'}`}
            >
              Snap: {gridSnap ? 'ON' : 'OFF'}
            </button>
            <button onClick={exportFloorPlanPng} className="flex-1 rounded-lg bg-[#262626] border border-[#333333] py-1.5 text-[11px] text-[#CCAD8F] hover:bg-[#303030]">
              Export PNG
            </button>
          </div>
        </div>
      </aside>

      {/* Center Interactive SVG Floor Plan */}
      <div className="flex-1 bg-[#141414] p-4 flex items-center justify-center overflow-auto">
        <svg
          ref={svgRef}
          viewBox="0 0 720 440"
          onMouseMove={handlePointerMove}
          onMouseUp={() => setDragging(null)}
          onMouseLeave={() => setDragging(null)}
          onTouchMove={handlePointerMove}
          onTouchEnd={() => setDragging(null)}
          onClick={() => setSelectedId(null)}
          className="w-full max-w-[780px] aspect-[720/440] rounded-xl border border-[#333333] bg-[#1A1A1A] shadow-2xl select-none touch-none"
        >
          <defs>
            <pattern id="fp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#2A2A2A" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="720" height="440" fill="url(#fp-grid)" />

          {/* 180-Degree Line of Action */}
          {plan.showAxis && (
            <g>
              <line
                x1={plan.axis.x1}
                y1={plan.axis.y1}
                x2={plan.axis.x2}
                y2={plan.axis.y2}
                stroke="#B3001B"
                strokeWidth="2"
                strokeDasharray="6 5"
              />
              <text
                x={(plan.axis.x1 + plan.axis.x2) / 2}
                y={(plan.axis.y1 + plan.axis.y2) / 2 - 8}
                fill="#B3001B"
                fontSize="10"
                fontWeight="bold"
                textAnchor="middle"
              >
                180° LINE OF ACTION
              </text>
              <circle
                cx={plan.axis.x1}
                cy={plan.axis.y1}
                r="6"
                fill="#B3001B"
                className="cursor-move"
                onMouseDown={(e) => { e.stopPropagation(); setDragging({ mode: 'axis1' }); }}
              />
              <circle
                cx={plan.axis.x2}
                cy={plan.axis.y2}
                r="6"
                fill="#B3001B"
                className="cursor-move"
                onMouseDown={(e) => { e.stopPropagation(); setDragging({ mode: 'axis2' }); }}
              />
            </g>
          )}

          {/* Floor Plan Objects */}
          {plan.items.map((it) => {
            const isSel = it.id === selectedId;
            return (
              <g
                key={it.id}
                transform={`translate(${it.x}, ${it.y}) rotate(${it.rotation || 0})`}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  const pt = getSvgCoords(e);
                  setSelectedId(it.id);
                  setDragging({ mode: 'item', id: it.id, ox: pt.x - it.x, oy: pt.y - it.y });
                }}
                onTouchStart={(e) => {
                  e.stopPropagation();
                  const pt = getSvgCoords(e);
                  setSelectedId(it.id);
                  setDragging({ mode: 'item', id: it.id, ox: pt.x - it.x, oy: pt.y - it.y });
                }}
                onClick={(e) => e.stopPropagation()}
                className="cursor-move"
              >
                {/* Selection ring */}
                {isSel && <circle r={26} fill="none" stroke="#CCAD8F" strokeWidth="1.5" strokeDasharray="3 3" />}

                {it.type === 'wall' && (
                  <rect x={-35 * (it.scale || 1)} y={-4} width={70 * (it.scale || 1)} height={8} rx="2" fill={it.color || '#CCAD8F'} />
                )}
                {it.type === 'door' && (
                  <g>
                    <line x1="-18" y1="0" x2="18" y2="0" stroke="#CCAD8F" strokeWidth="3" />
                    <path d="M -18 0 A 36 36 0 0 1 18 -36" fill="none" stroke="#7EA3CC" strokeWidth="1.5" strokeDasharray="3 3" />
                  </g>
                )}
                {it.type === 'window' && (
                  <g>
                    <rect x="-24" y="-4" width="48" height="8" fill="#7EA3CC" opacity="0.7" />
                    <path d="M 0 6 L 0 26 M -5 20 L 0 26 L 5 20" stroke="#7EA3CC" strokeWidth="1.5" fill="none" />
                  </g>
                )}
                {it.type === 'table' && (
                  <rect x={-28 * (it.scale || 1)} y={-16 * (it.scale || 1)} width={56 * (it.scale || 1)} height={32 * (it.scale || 1)} rx="4" fill="#3A3128" stroke="#CCAD8F" strokeWidth="1.5" />
                )}
                {it.type === 'chair' && (
                  <rect x="-10" y="-10" width="20" height="20" rx="4" fill="#303030" stroke="#9E9B95" strokeWidth="1.5" />
                )}
                {it.type === 'car' && (
                  <rect x="-36" y="-18" width="72" height="36" rx="8" fill="#2A2A2A" stroke="#7EA3CC" strokeWidth="1.8" />
                )}
                {it.type === 'flag' && (
                  <line x1="-22" y1="0" x2="22" y2="0" stroke="#111" strokeWidth="6" strokeLinecap="round" />
                )}
                {it.type === 'actor' && (
                  <g>
                    <ellipse cx="0" cy="0" rx="14" ry="20" fill={it.color || '#255C99'} opacity="0.88" stroke="#EAE6DF" strokeWidth="1.5" />
                    <circle cx="2" cy="0" r="9" fill="#1A1A1A" stroke="#EAE6DF" strokeWidth="1.5" />
                    <polygon points="12,-5 22,0 12,5" fill="#CCAD8F" />
                  </g>
                )}
                {it.type === 'camera' && (
                  <g>
                    {/* Dynamic FOV Cone */}
                    <polygon
                      points={`10,0 125,${-getFovSpread(it.lens)} 125,${getFovSpread(it.lens)}`}
                      fill={it.color || '#7EA3CC'}
                      opacity="0.2"
                    />
                    <rect x="-14" y="-10" width="24" height="20" rx="3" fill="#262626" stroke={it.color || '#7EA3CC'} strokeWidth="2" />
                    <polygon points="10,-6 18,-10 18,10 10,6" fill={it.color || '#7EA3CC'} />
                  </g>
                )}
                {it.type === 'light' && (
                  <g>
                    <polygon points="8,0 105,-34 105,34" fill={getLightColor(it.kelvin)} opacity="0.22" />
                    <circle cx="0" cy="0" r="10" fill={getLightColor(it.kelvin)} stroke="#1A1A1A" strokeWidth="2" />
                    <line x1="-14" y1="-10" x2="14" y2="-10" stroke={getLightColor(it.kelvin)} strokeWidth="1.5" />
                  </g>
                )}

                <text
                  y={it.type === 'actor' ? 32 : 24}
                  fill="#EAE6DF"
                  fontSize="10"
                  fontWeight="600"
                  textAnchor="middle"
                  transform={`rotate(${-(it.rotation || 0)})`}
                >
                  {it.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Right Object Inspector */}
      <aside className="w-full lg:w-64 border-t lg:border-t-0 lg:border-l border-[#333333] bg-[#1A1A1A] p-4 space-y-4">
        <div className="text-xs font-bold uppercase tracking-wider text-[#CCAD8F]">Inspector</div>
        {selectedItem ? (
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[10px] uppercase text-[#9E9B95] mb-1">Label</label>
              <input
                type="text"
                value={selectedItem.label}
                onChange={(e) => updateSelected('label', e.target.value)}
                dir="auto"
                className="w-full rounded bg-[#262626] border border-[#333333] px-2.5 py-1.5 text-[#EAE6DF] outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase text-[#9E9B95] mb-1">Rotation ({selectedItem.rotation || 0}°)</label>
              <input
                type="range"
                min="-180"
                max="180"
                value={selectedItem.rotation || 0}
                onChange={(e) => updateSelected('rotation', Number(e.target.value))}
                className="w-full accent-[#255C99]"
              />
            </div>
            {(selectedItem.type === 'wall' || selectedItem.type === 'table') && (
              <div>
                <label className="block text-[10px] uppercase text-[#9E9B95] mb-1">Scale ({selectedItem.scale || 1}x)</label>
                <input
                  type="range"
                  min="0.6"
                  max="4"
                  step="0.2"
                  value={selectedItem.scale || 1}
                  onChange={(e) => updateSelected('scale', Number(e.target.value))}
                  className="w-full accent-[#CCAD8F]"
                />
              </div>
            )}
            {selectedItem.type === 'camera' && (
              <div>
                <label className="block text-[10px] uppercase text-[#9E9B95] mb-1">Lens FOV</label>
                {selectedItem.lens && !LENSES.includes(selectedItem.lens) ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={selectedItem.lens}
                      onChange={(e) => updateSelected('lens', e.target.value)}
                      placeholder="e.g. 28mm"
                      className="w-full rounded bg-[#262626] border border-[#7EA3CC]/50 px-2 py-1.5 text-[#EAE6DF] outline-none"
                    />
                    <button
                      onClick={() => updateSelected('lens', '35mm')}
                      title="Back to preset lenses"
                      className="rounded bg-[#262626] border border-[#333333] p-1.5 text-[#9E9B95] hover:text-white"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <select
                    value={selectedItem.lens || '35mm'}
                    onChange={(e) => {
                      if (e.target.value === '__custom__') updateSelected('lens', '28mm');
                      else updateSelected('lens', e.target.value);
                    }}
                    className="w-full rounded bg-[#262626] border border-[#333333] px-2 py-1.5 text-[#EAE6DF]"
                  >
                    {LENSES.map((l) => <option key={l} value={l}>{l}</option>)}
                    <option value="__custom__">Custom Lens...</option>
                  </select>
                )}
              </div>
            )}
            {selectedItem.type === 'light' && (
              <div>
                <label className="block text-[10px] uppercase text-[#9E9B95] mb-1">Color Temp / Gel</label>
                <select
                  value={selectedItem.kelvin || '5600K'}
                  onChange={(e) => updateSelected('kelvin', e.target.value)}
                  className="w-full rounded bg-[#262626] border border-[#333333] px-2 py-1.5 text-[#EAE6DF]"
                >
                  {['5600K', '3200K', 'Neon Red', 'Cyan'].map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </div>
            )}
            <button onClick={deleteSelected} className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-[#B3001B]/20 border border-[#B3001B]/50 py-2 text-xs font-medium text-[#EAE6DF] hover:bg-[#B3001B]">
              <Trash2 className="w-3.5 h-3.5" /> Delete Object
            </button>
          </div>
        ) : (
          <p className="text-xs text-[#9E9B95] leading-relaxed">
            Click any element on the floor plan to drag, rotate, adjust lens FOV cone, or change lighting color temperature.
          </p>
        )}
      </aside>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENT: STORYBOARD ANIMATIC PLAYER
// ============================================================================

function AnimaticPlayer({ scene, shots }) {
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const [elapsedInShot, setElapsedInShot] = useState(0);

  const currentShot = shots[activeIdx];
  const currentDur = Math.max(1, Number(currentShot?.durationSec) || 4);

  useEffect(() => {
    setActiveIdx(0);
    setElapsedInShot(0);
    setPlaying(false);
  }, [scene?.id]);

  useEffect(() => {
    if (!playing || shots.length === 0) return;
    const timer = setInterval(() => {
      setElapsedInShot((prev) => {
        if (prev + 0.1 >= currentDur) {
          if (activeIdx + 1 < shots.length) {
            setActiveIdx((idx) => idx + 1);
            return 0;
          } else if (loop) {
            setActiveIdx(0);
            return 0;
          } else {
            setPlaying(false);
            return currentDur;
          }
        }
        return +(prev + 0.1).toFixed(2);
      });
    }, 100);
    return () => clearInterval(timer);
  }, [playing, activeIdx, currentDur, shots.length, loop]);

  if (shots.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-sm text-[#9E9B95] p-8">
        Add shots to Scene {scene?.number} in the Shot List tab to preview the Animatic.
      </div>
    );
  }

  const displayImg = currentShot?.storyboard || currentShot?.moodRefs?.[0]?.src || null;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 bg-[#141414] overflow-y-auto">
      <div className="w-full max-w-4xl space-y-4">
        {/* 16:9 Cinema Frame */}
        <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-[#333333] bg-[#0D0D0D] shadow-2xl flex items-center justify-center">
          {displayImg ? (
            <img src={displayImg} alt={currentShot.shotNumber} className="w-full h-full object-contain" />
          ) : (
            <div className="text-center space-y-2">
              <div className="text-3xl font-bold text-[#CCAD8F]">SHOT {currentShot.shotNumber}</div>
              <div className="text-xs text-[#7EA3CC]">{currentShot.size} • {currentShot.lens} • {currentShot.movement}</div>
            </div>
          )}

          {/* Cinematic Lower Third */}
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="rounded bg-[#B3001B] px-2 py-0.5 text-white">SHOT {currentShot.shotNumber}</span>
                <span className="text-[#CCAD8F]">{currentShot.size}</span>
                <span className="text-[#7EA3CC]">{currentShot.lens}</span>
                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-[#EAE6DF]">{currentShot.audio}</span>
              </div>
              <p className="mt-1 text-xs text-[#EAE6DF]/90" dir="auto">{currentShot.notes || 'No description'}</p>
            </div>
            <div className="text-xs font-mono text-[#CCAD8F]">
              {elapsedInShot.toFixed(1)}s / {currentDur}s
            </div>
          </div>
        </div>

        {/* Transport Controls */}
        <div className="flex items-center justify-between rounded-xl border border-[#333333] bg-[#262626] px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPlaying(!playing)}
              className="flex items-center gap-1.5 rounded-lg bg-[#B3001B] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#cc001f]"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Pause' : 'Play Animatic'}
            </button>
            <button
              onClick={() => { setActiveIdx(0); setElapsedInShot(0); }}
              className="rounded-lg bg-[#1A1A1A] p-2 text-[#EAE6DF] hover:bg-[#333333]"
              title="Restart"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setLoop(!loop)}
              className={`rounded-lg p-2 ${loop ? 'bg-[#255C99] text-white' : 'bg-[#1A1A1A] text-[#9E9B95]'}`}
              title="Loop"
            >
              <Repeat className="w-3.5 h-3.5" />
            </button>
          </div>
          <span className="text-xs text-[#9E9B95]">
            Shot {activeIdx + 1} of {shots.length} • Total {shots.reduce((a, s) => a + (Number(s.durationSec) || 4), 0)}s
          </span>
        </div>

        {/* Timeline Scrubber */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {shots.map((sh, idx) => (
            <button
              key={sh.id}
              onClick={() => { setActiveIdx(idx); setElapsedInShot(0); }}
              style={{ flex: Math.max(1, Number(sh.durationSec) || 4) }}
              className={`min-w-[72px] rounded-lg border p-2 text-left transition ${
                idx === activeIdx
                  ? 'border-[#CCAD8F] bg-[#255C99]/40 text-white'
                  : 'border-[#333333] bg-[#1A1A1A] text-[#9E9B95] hover:border-[#7EA3CC]/40'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span>{sh.shotNumber}</span>
                <span className="text-[10px] opacity-75">{sh.durationSec || 4}s</span>
              </div>
              <div className="text-[10px] truncate opacity-80">{sh.size}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENT: ON-SET DIGITAL CLAPPERBOARD, TAKE LOGGER & DIT BACKUP
// ============================================================================

function OnSetSlateWorkspace({ project, scenes, onUpdateProject, showToast }) {
  const [selectedSceneId, setSelectedSceneId] = useState(scenes[0]?.id || '');
  const sceneShots = project.shots.filter((s) => s.sceneId === selectedSceneId);
  const [selectedShotId, setSelectedShotId] = useState(sceneShots[0]?.id || '');

  const activeScene = scenes.find((s) => s.id === selectedSceneId) || scenes[0];
  const activeShot = sceneShots.find((s) => s.id === selectedShotId) || sceneShots[0];

  // Slate state
  const [roll, setRoll] = useState(project.ditRolls?.[0]?.roll || 'A001');
  const [takeNum, setTakeNum] = useState(1);
  const [prefix, setPrefix] = useState(''); // '' | 'R' | 'V'
  const [takeFlag, setTakeFlag] = useState(''); // '' | 'SER' | 'PU'
  const [fps, setFps] = useState(24);
  const [softSticks, setSoftSticks] = useState(false);
  const [mosMode, setMosMode] = useState(false);
  const [tailSlate, setTailSlate] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const [clapping, setClapping] = useState(false);
  const [flash, setFlash] = useState(false);
  const [tcRunning, setTcRunning] = useState(true);
  const [timecode, setTimecode] = useState('00:00:00:00');
  const [rightSubTab, setRightSubTab] = useState('takes'); // 'takes' | 'dit'
  const [showAllTakes, setShowAllTakes] = useState(false);

  // Sync shot & MOS when scene/shot changes
  useEffect(() => {
    if (activeShot) {
      setMosMode(activeShot.audio === 'MOS');
      const existingTakes = (project.takes || []).filter((t) => t.shotId === activeShot.id);
      setTakeNum(existingTakes.length + 1);
    }
  }, [activeShot?.id]);

  // Live SMPTE Timecode
  useEffect(() => {
    if (!tcRunning) return;
    const interval = setInterval(() => {
      const d = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const ff = Math.floor((d.getMilliseconds() / 1000) * fps);
      setTimecode(`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}:${pad(ff)}`);
    }, Math.max(16, Math.floor(1000 / fps)));
    return () => clearInterval(interval);
  }, [tcRunning, fps]);

  const handleClapAndLog = useCallback(() => {
    unlockAudioContext();
    setClapping(true);
    // Schedule clap audio synchronously inside user gesture (required by Safari/iOS)
    if (!mosMode) {
      playClapSound(softSticks, 0.15);
    }
    setTimeout(() => {
      setClapping(false);
      setFlash(true);
      setTimeout(() => setFlash(false), 110);

      // Log take automatically
      const newTake = {
        id: uid(),
        sceneId: activeScene?.id || '',
        shotId: activeShot?.id || '',
        shotNumber: `${prefix}${activeShot?.shotNumber || activeScene?.number || '1'}`,
        roll,
        take: takeNum,
        flag: takeFlag,
        tc: timecode,
        lens: activeShot?.lens || '35mm',
        audio: mosMode ? 'MOS' : 'SYNC',
        status: 'GOOD',
        circled: false,
        note: ''
      };
      onUpdateProject((p) => ({ ...p, takes: [newTake, ...(p.takes || [])] }));
      setTakeNum((n) => n + 1);
      showToast(
        mosMode
          ? `Logged MOS ${newTake.shotNumber} Take ${newTake.take} (No Audio)`
          : `Logged ${newTake.shotNumber} Take ${newTake.take} (${timecode})`
      );
    }, 160);
  }, [activeScene, activeShot, prefix, roll, takeNum, takeFlag, timecode, mosMode, softSticks, onUpdateProject, showToast]);

  // Spacebar shortcut for clapping
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        handleClapAndLog();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleClapAndLog]);

  const visibleTakes = (project.takes || []).filter((t) => showAllTakes || t.shotId === activeShot?.id);

  const exportCameraReportCsv = () => {
    const headers = ['Roll', 'Shot', 'Take', 'Timecode', 'Lens', 'Audio', 'Status', 'Circle Take', 'Notes'];
    const rows = (project.takes || []).map((t) => [
      t.roll, t.shotNumber, t.take, t.tc, t.lens, t.audio, t.status, t.circled ? 'CIRCLE' : '', `"${(t.note || '').replace(/"/g, '""')}"`
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.title}-camera-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`flex-1 flex flex-col overflow-hidden bg-[#141414] ${fullScreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* Top Quick Selector Bar */}
      {!fullScreen && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#333333] bg-[#262626] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedSceneId}
              onChange={(e) => {
                setSelectedSceneId(e.target.value);
                const firstShot = project.shots.find((s) => s.sceneId === e.target.value);
                setSelectedShotId(firstShot?.id || '');
              }}
              className="rounded-lg bg-[#1A1A1A] border border-[#333333] px-2.5 py-1.5 text-xs text-[#EAE6DF]"
            >
              {scenes.map((sc) => (
                <option key={sc.id} value={sc.id}>Scene {sc.number}: {sc.heading.slice(0, 32)}</option>
              ))}
            </select>
            <select
              value={selectedShotId}
              onChange={(e) => setSelectedShotId(e.target.value)}
              className="rounded-lg bg-[#1A1A1A] border border-[#333333] px-2.5 py-1.5 text-xs text-[#CCAD8F] font-semibold"
            >
              {sceneShots.map((sh) => (
                <option key={sh.id} value={sh.id}>Shot {sh.shotNumber} ({sh.size} / {sh.lens})</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => playClapSound(softSticks, 0)}
              className="flex items-center gap-1 rounded-lg bg-[#1A1A1A] border border-[#333333] px-2.5 py-1.5 text-xs text-[#7EA3CC] hover:bg-[#333333] hover:text-white"
              title="Test Clapperboard Sound"
            >
              <Volume2 className="w-3.5 h-3.5" /> Test Sound
            </button>
            <button
              onClick={() => setSoftSticks(!softSticks)}
              className={`rounded-lg px-2.5 py-1.5 text-xs border ${softSticks ? 'bg-[#255C99] border-[#255C99] text-white' : 'bg-[#1A1A1A] border-[#333333] text-[#9E9B95]'}`}
            >
              Soft Sticks
            </button>
            <button
              onClick={() => setTailSlate(!tailSlate)}
              className={`rounded-lg px-2.5 py-1.5 text-xs border ${tailSlate ? 'bg-[#CCAD8F] border-[#CCAD8F] text-[#141414] font-bold' : 'bg-[#1A1A1A] border-[#333333] text-[#9E9B95]'}`}
            >
              Tail Slate (180°)
            </button>
            <button
              onClick={() => setFullScreen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-[#1A1A1A] border border-[#333333] px-3 py-1.5 text-xs text-[#EAE6DF] hover:bg-[#333333]"
            >
              <Maximize2 className="w-3.5 h-3.5" /> Full-Screen Slate
            </button>
          </div>
        </div>
      )}

      {/* Main Split: Digital Clapperboard + Connected Logger */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* Left/Center: Authentic Digital Clapperboard */}
        <div className={`flex-1 flex flex-col items-center justify-center p-4 sm:p-8 relative ${flash ? 'bg-white' : 'bg-[#141414]'} transition-colors duration-75`}>
          {fullScreen && (
            <button
              onClick={() => setFullScreen(false)}
              className="absolute top-4 right-4 z-20 flex items-center gap-1.5 rounded-lg bg-[#262626] border border-[#333333] px-3 py-1.5 text-xs text-white"
            >
              <Minimize2 className="w-3.5 h-3.5" /> Exit Full-Screen
            </button>
          )}

          {/* Clapperboard Container (flips 180deg in Tail Slate mode) */}
          <div className={`w-full max-w-[620px] transition-transform duration-300 ${tailSlate ? 'rotate-180' : ''}`}>
            {/* Hinged Top Clapper Stick */}
            <div
              onClick={handleClapAndLog}
              style={{
                transformOrigin: 'left bottom',
                transform: clapping ? 'rotate(-22deg)' : 'rotate(0deg)',
                backgroundImage: 'repeating-linear-gradient(-45deg, #EAE6DF 0, #EAE6DF 22px, #141414 22px, #141414 44px)'
              }}
              className="h-10 w-full rounded-t-lg border-2 border-[#EAE6DF] cursor-pointer transition-transform duration-150 shadow-lg flex items-center justify-between px-3"
              title="Click to Clap & Log Take (or press Spacebar)"
            >
              <span className="rounded bg-[#141414] px-2 py-0.5 text-[10px] font-bold tracking-widest text-[#CCAD8F]">PIXEL SCRIPT</span>
              {mosMode && (
                <span className="rounded bg-[#B3001B] px-2 py-0.5 text-[10px] font-bold text-white animate-pulse">
                  MOS — NO AUDIO
                </span>
              )}
            </div>

            {/* Bottom Stationary Stick */}
            <div
              style={{
                backgroundImage: 'repeating-linear-gradient(45deg, #EAE6DF 0, #EAE6DF 22px, #141414 22px, #141414 44px)'
              }}
              className="h-5 w-full border-x-2 border-b-2 border-[#EAE6DF]"
            />

            {/* Main Slate Body */}
            <div className="rounded-b-xl border-x-2 border-b-2 border-[#EAE6DF] bg-[#161616] text-[#EAE6DF] font-mono shadow-2xl overflow-hidden">
              {/* Production Row */}
              <div className="flex items-center justify-between border-b border-[#333333] px-4 py-2.5 bg-[#1C1C1C]">
                <div>
                  <div className="text-[9px] uppercase text-[#9E9B95]">PRODUCTION</div>
                  <div className="text-base font-bold tracking-wider text-white" dir="auto">{project.title}</div>
                </div>
                <div className="text-right">
                  <div className="text-[9px] uppercase text-[#9E9B95]">TIMECODE ({fps} FPS)</div>
                  <div
                    onClick={() => setTcRunning(!tcRunning)}
                    className="text-xl sm:text-2xl font-bold tracking-widest text-[#B3001B] cursor-pointer"
                    title="Click to Pause/Resume Timecode"
                  >
                    {timecode}
                  </div>
                </div>
              </div>

              {/* Roll / Scene / Take Big Grid */}
              <div className="grid grid-cols-3 divide-x divide-[#333333] border-b border-[#333333] text-center">
                <div className="p-3">
                  <div className="text-[10px] uppercase text-[#9E9B95] mb-1">ROLL</div>
                  <input
                    type="text"
                    value={roll}
                    onChange={(e) => setRoll(e.target.value)}
                    className="w-full bg-transparent text-center text-2xl sm:text-3xl font-bold text-[#7EA3CC] outline-none"
                  />
                </div>
                <div className="p-3">
                  <div className="flex items-center justify-center gap-1 text-[10px] uppercase text-[#9E9B95] mb-1">
                    <span>SCENE</span>
                    {['R', 'V'].map((p) => (
                      <button
                        key={p}
                        onClick={() => setPrefix(prefix === p ? '' : p)}
                        className={`rounded px-1 text-[9px] ${prefix === p ? 'bg-[#B3001B] text-white' : 'bg-[#262626]'}`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-[#CCAD8F]">
                    {prefix}{activeShot?.shotNumber || activeScene?.number || '1'}
                  </div>
                </div>
                <div className="p-3">
                  <div className="flex items-center justify-center gap-1 text-[10px] uppercase text-[#9E9B95] mb-1">
                    <span>TAKE</span>
                    {['SER', 'PU'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setTakeFlag(takeFlag === f ? '' : f)}
                        className={`rounded px-1 text-[9px] ${takeFlag === f ? 'bg-[#255C99] text-white' : 'bg-[#262626]'}`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => setTakeNum((n) => Math.max(1, n - 1))} className="rounded bg-[#262626] px-2 py-0.5 text-sm">-</button>
                    <span className="text-2xl sm:text-3xl font-bold text-white">{takeNum}</span>
                    <button onClick={() => setTakeNum((n) => n + 1)} className="rounded bg-[#262626] px-2 py-0.5 text-sm">+</button>
                  </div>
                </div>
              </div>

              {/* Director / DP / Lens / Date Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-[#333333] border-b border-[#333333] text-xs">
                <div className="p-2.5">
                  <div className="text-[9px] text-[#9E9B95]">DIRECTOR</div>
                  <div className="font-semibold truncate">{project.director || 'Director'}</div>
                </div>
                <div className="p-2.5">
                  <div className="text-[9px] text-[#9E9B95]">CAMERA / DP</div>
                  <div className="font-semibold truncate">{project.dp || 'DP'}</div>
                </div>
                <div className="p-2.5">
                  <div className="text-[9px] text-[#9E9B95]">LENS</div>
                  <div className="font-semibold text-[#7EA3CC]">{activeShot?.lens || '35mm'}</div>
                </div>
                <div className="p-2.5">
                  <div className="text-[9px] text-[#9E9B95]">FPS</div>
                  <select
                    value={fps}
                    onChange={(e) => setFps(Number(e.target.value))}
                    className="bg-transparent font-semibold text-[#EAE6DF] outline-none"
                  >
                    {[24, 25, 30, 60].map((f) => <option key={f} value={f} className="bg-[#1A1A1A]">{f} fps</option>)}
                  </select>
                </div>
              </div>

              {/* Status Pills Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#1C1C1C] text-[11px] font-sans">
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-[#262626] px-2 py-0.5 font-semibold text-[#CCAD8F]">{activeScene?.intExt || 'INT'}</span>
                  <span className="rounded bg-[#262626] px-2 py-0.5 font-semibold text-[#7EA3CC]">{activeScene?.dayNight || 'NIGHT'}</span>
                  <button
                    onClick={() => setMosMode(!mosMode)}
                    className={`flex items-center gap-1 rounded px-2 py-0.5 font-semibold ${mosMode ? 'bg-[#B3001B] text-white' : 'bg-[#255C99] text-white'}`}
                  >
                    {mosMode ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                    {mosMode ? 'MOS' : 'SYNC'}
                  </button>
                </div>
                <span className="text-[10px] text-[#9E9B95]">{new Date().toISOString().slice(0, 10)}</span>
              </div>
            </div>
          </div>

          {/* Big Clap CTA */}
          <div className="mt-5 flex items-center gap-3">
            <button
              onClick={handleClapAndLog}
              className="flex items-center gap-2 rounded-xl bg-[#B3001B] px-8 py-3 text-sm font-bold tracking-wide text-white shadow-xl hover:bg-[#cc001f] active:scale-95 transition"
            >
              <Clapperboard className="w-4 h-4" /> CLAP & LOG TAKE (SPACE)
            </button>
          </div>
        </div>

        {/* Right Panel: Connected Shot Ref + Take Logger + DIT Backup */}
        {!fullScreen && (
          <aside className="w-full lg:w-[400px] border-t lg:border-t-0 lg:border-l border-[#333333] bg-[#1A1A1A] flex flex-col">
            {/* Connected Shot Reference Card */}
            {activeShot && (
              <div className="border-b border-[#333333] bg-[#262626] p-3.5 flex items-center gap-3">
                <div className="w-24 aspect-video rounded bg-[#141414] border border-[#333333] overflow-hidden shrink-0 flex items-center justify-center">
                  {activeShot.storyboard || activeShot.moodRefs?.[0]?.src ? (
                    <img src={activeShot.storyboard || activeShot.moodRefs[0].src} alt="Ref" className="w-full h-full object-cover" />
                  ) : (
                    <Film className="w-4 h-4 text-[#9E9B95]" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#CCAD8F]">Shot {activeShot.shotNumber} — {activeShot.size}</span>
                    <button
                      onClick={() =>
                        onUpdateProject((p) => ({
                          ...p,
                          shots: p.shots.map((s) => (s.id === activeShot.id ? { ...s, done: !s.done } : s))
                        }))
                      }
                      className={`flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold ${
                        activeShot.done ? 'bg-[#255C99] text-white' : 'bg-[#1A1A1A] text-[#9E9B95] border border-[#333333]'
                      }`}
                    >
                      <Check className="w-3 h-3" /> {activeShot.done ? 'Shot Done' : 'Mark Done'}
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-[#9E9B95] truncate" dir="auto">{activeShot.notes || 'No notes'}</p>
                </div>
              </div>
            )}

            {/* Sub-tabs: Take Logger | DIT Backup */}
            <div className="grid grid-cols-2 border-b border-[#333333] p-2 gap-1 bg-[#1A1A1A]">
              <button
                onClick={() => setRightSubTab('takes')}
                className={`rounded-md py-1.5 text-xs font-medium ${rightSubTab === 'takes' ? 'bg-[#255C99] text-white' : 'text-[#9E9B95]'}`}
              >
                Take Logger ({visibleTakes.length})
              </button>
              <button
                onClick={() => setRightSubTab('dit')}
                className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium ${rightSubTab === 'dit' ? 'bg-[#255C99] text-white' : 'text-[#9E9B95]'}`}
              >
                <HardDrive className="w-3.5 h-3.5" /> DIT Backup
              </button>
            </div>

            {rightSubTab === 'takes' ? (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-[#333333] text-[11px]">
                  <label className="flex items-center gap-1.5 text-[#9E9B95] cursor-pointer">
                    <input type="checkbox" checked={showAllTakes} onChange={(e) => setShowAllTakes(e.target.checked)} className="accent-[#255C99]" />
                    Show all project takes
                  </label>
                  <button onClick={exportCameraReportCsv} className="text-[#7EA3CC] hover:text-white font-medium">
                    Export CSV
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                  {visibleTakes.map((tk) => (
                    <div
                      key={tk.id}
                      className={`rounded-lg border p-2.5 space-y-1.5 ${
                        tk.circled ? 'border-[#CCAD8F] bg-[#CCAD8F]/10' : 'border-[#333333] bg-[#262626]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() =>
                              onUpdateProject((p) => ({
                                ...p,
                                takes: p.takes.map((x) => (x.id === tk.id ? { ...x, circled: !x.circled } : x))
                              }))
                            }
                            title="Circle Take (Editor Preferred)"
                          >
                            <Star className={`w-4 h-4 ${tk.circled ? 'fill-[#CCAD8F] text-[#CCAD8F]' : 'text-[#9E9B95]'}`} />
                          </button>
                          <span className="font-bold text-[#EAE6DF]">{tk.shotNumber} — T{tk.take}</span>
                          <span className="text-[10px] font-mono text-[#7EA3CC]">{tk.tc}</span>
                        </div>
                        <select
                          value={tk.status}
                          onChange={(e) =>
                            onUpdateProject((p) => ({
                              ...p,
                              takes: p.takes.map((x) => (x.id === tk.id ? { ...x, status: e.target.value } : x))
                            }))
                          }
                          className="rounded bg-[#141414] border border-[#333333] px-1.5 py-0.5 text-[10px] font-bold text-[#CCAD8F]"
                        >
                          {['GOOD', 'NG', 'FS', 'TECH'].map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </div>
                      <input
                        type="text"
                        value={tk.note || ''}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            takes: p.takes.map((x) => (x.id === tk.id ? { ...x, note: e.target.value } : x))
                          }))
                        }
                        placeholder="Scripty / camera note..."
                        dir="auto"
                        className="w-full rounded bg-[#141414] border border-[#333333] px-2 py-1 text-[11px] text-[#EAE6DF] outline-none"
                      />
                    </div>
                  ))}
                  {visibleTakes.length === 0 && (
                    <div className="text-center text-xs text-[#9E9B95] py-8">
                      Tap CLAP or press Spacebar to log your first take.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* DIT Media Backup Checklist */
              <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                <button
                  onClick={() => {
                    const nextNum = (project.ditRolls?.length || 0) + 1;
                    const name = `A${String(nextNum).padStart(3, '0')}`;
                    onUpdateProject((p) => ({
                      ...p,
                      ditRolls: [...(p.ditRolls || []), { id: uid(), roll: name, driveA: false, driveB: false, verified: false, notes: '' }]
                    }));
                  }}
                  className="w-full rounded-lg bg-[#255C99] py-1.5 text-xs font-semibold text-white hover:bg-[#2f6eb5]"
                >
                  + Add Camera Roll
                </button>
                {(project.ditRolls || []).map((r) => {
                  const safe = r.driveA && r.driveB && r.verified;
                  return (
                    <div key={r.id} className="rounded-lg border border-[#333333] bg-[#262626] p-3 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-[#7EA3CC]">{r.roll}</span>
                        <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${safe ? 'bg-emerald-700/40 text-emerald-300' : 'bg-[#B3001B]/25 text-[#EAE6DF]'}`}>
                          {safe ? 'SAFE TO FORMAT' : 'PENDING BACKUP'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px]">
                        {[
                          { key: 'driveA', label: 'Drive A' },
                          { key: 'driveB', label: 'Drive B' },
                          { key: 'verified', label: 'Verified' }
                        ].map((chk) => (
                          <label key={chk.key} className="flex items-center gap-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!!r[chk.key]}
                              onChange={() =>
                                onUpdateProject((p) => ({
                                  ...p,
                                  ditRolls: p.ditRolls.map((x) => (x.id === r.id ? { ...x, [chk.key]: !x[chk.key] } : x))
                                }))
                              }
                              className="accent-[#255C99]"
                            />
                            {chk.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENT: SMART SCHEDULING WORKSPACE (4 SEPARATE SUB-TABS)
// ============================================================================

function ScheduleWorkspace({ project, scenes, onUpdateProject, onOpenPrint, showToast }) {
  const [subTab, setSubTab] = useState('stripboard'); // 'stripboard' | 'dood' | 'callsheet' | 'directory'
  const [planBOnly, setPlanBOnly] = useState(false);
  const [indieMode, setIndieMode] = useState(true);
  const [selectedDayNum, setSelectedDayNum] = useState(1);

  const schedule = project.schedule || { items: [], boneyard: [], callSheets: {} };

  // Ensure any new scenes from script appear in schedule or boneyard
  const scheduledSceneIds = new Set(schedule.items.filter((i) => i.type === 'scene').map((i) => i.sceneId));
  const boneyardIds = new Set(schedule.boneyard || []);
  const unplacedScenes = scenes.filter((s) => !scheduledSceneIds.has(s.id) && !boneyardIds.has(s.id));

  const updateSchedule = (updater) => {
    onUpdateProject((p) => ({ ...p, schedule: updater(p.schedule || { items: [], boneyard: [], callSheets: {} }) }));
  };

  // Group items by Shoot Day for summary & DOOD
  const shootDays = useMemo(() => {
    const days = [];
    let currentDay = { dayNumber: 1, date: new Date().toISOString().slice(0, 10), sceneIds: [], totalEighths: 0 };
    schedule.items.forEach((item) => {
      if (item.type === 'day') {
        if (currentDay.sceneIds.length > 0 || days.length > 0) days.push(currentDay);
        currentDay = { dayNumber: item.dayNumber, date: item.date || '', sceneIds: [], totalEighths: 0 };
      } else if (item.type === 'scene') {
        const sc = scenes.find((s) => s.id === item.sceneId);
        if (sc) {
          currentDay.sceneIds.push(sc.id);
          currentDay.totalEighths += sc.eighths;
        }
      }
    });
    days.push(currentDay);
    return days;
  }, [schedule.items, scenes]);

  // 3-Step Auto-Sort: Location -> INT/EXT -> DAY/NIGHT
  const handleAutoSort = () => {
    const sceneItems = [
      ...schedule.items.filter((i) => i.type === 'scene'),
      ...unplacedScenes.map((s) => ({ id: uid(), type: 'scene', sceneId: s.id, isPlanB: false }))
    ];
    sceneItems.sort((a, b) => {
      const sa = scenes.find((s) => s.id === a.sceneId);
      const sb = scenes.find((s) => s.id === b.sceneId);
      if (!sa || !sb) return 0;
      const locCmp = sa.location.localeCompare(sb.location);
      if (locCmp !== 0) return locCmp;
      const ieCmp = sa.intExt.localeCompare(sb.intExt);
      if (ieCmp !== 0) return ieCmp;
      return sa.dayNight.localeCompare(sb.dayNight);
    });
    updateSchedule((sch) => ({
      ...sch,
      items: [{ id: uid(), type: 'day', dayNumber: 1, date: new Date().toISOString().slice(0, 10) }, ...sceneItems]
    }));
    showToast('Stripboard auto-sorted by Location → INT/EXT → DAY/NIGHT');
  };

  const moveItem = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= schedule.items.length) return;
    updateSchedule((sch) => {
      const next = [...sch.items];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...sch, items: next };
    });
  };

  // Get cast for a scene
  const getSceneCastNames = (sceneId) => {
    const names = new Set();
    project.breakdownTags
      .filter((t) => t.sceneId === sceneId && t.category === 'cast')
      .forEach((t) => names.add(t.text.toUpperCase()));
    const sc = scenes.find((s) => s.id === sceneId);
    sc?.blocks.forEach((b) => {
      if (b.type === 'character' && b.text?.trim()) names.add(b.text.trim().toUpperCase());
    });
    return Array.from(names);
  };

  // Active Call Sheet data
  const activeDayObj = shootDays.find((d) => d.dayNumber === selectedDayNum) || shootDays[0];
  const csData = schedule.callSheets?.[activeDayObj?.dayNumber] || {
    crewCall: '08:00',
    sunrise: '06:00',
    sunset: '19:45',
    weather: 'Clear',
    locationName: '',
    locationAddress: '',
    parking: '',
    hospital: '',
    notes: ''
  };

  const updateCallSheetField = (field, val) => {
    const dNum = activeDayObj?.dayNumber || 1;
    updateSchedule((sch) => ({
      ...sch,
      callSheets: {
        ...(sch.callSheets || {}),
        [dNum]: { ...csData, [field]: val }
      }
    }));
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#141414]">
      {/* Clean 4-Tab Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#333333] bg-[#1A1A1A] px-5 py-2.5">
        <div className="flex items-center gap-1 rounded-lg bg-[#141414] p-1 border border-[#333333]">
          {[
            { id: 'stripboard', label: 'Stripboard' },
            { id: 'dood', label: 'DOOD Matrix' },
            { id: 'callsheet', label: 'Call Sheet & Sides' },
            { id: 'directory', label: 'Cast & Crew' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                subTab === t.id ? 'bg-[#255C99] text-white' : 'text-[#9E9B95] hover:text-[#EAE6DF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4A. STRIPBOARD */}
      {subTab === 'stripboard' && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-5xl mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={handleAutoSort} className="flex items-center gap-1.5 rounded-lg bg-[#255C99] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2f6eb5]">
                  <Sparkles className="w-3.5 h-3.5" /> 3-Step Auto-Sort
                </button>
                <button
                  onClick={() =>
                    updateSchedule((sch) => ({
                      ...sch,
                      items: [...sch.items, { id: uid(), type: 'day', dayNumber: shootDays.length + 1, date: '' }]
                    }))
                  }
                  className="rounded-lg bg-[#262626] border border-[#333333] px-3 py-1.5 text-xs text-[#CCAD8F] hover:bg-[#303030]"
                >
                  + Add Shoot Day
                </button>
                <button
                  onClick={() =>
                    updateSchedule((sch) => ({
                      ...sch,
                      items: [...sch.items, { id: uid(), type: 'banner', label: 'MEAL BREAK / COMPANY MOVE' }]
                    }))
                  }
                  className="rounded-lg bg-[#262626] border border-[#333333] px-3 py-1.5 text-xs text-[#EAE6DF] hover:bg-[#303030]"
                >
                  + Add Banner
                </button>
              </div>
              <button
                onClick={() => setPlanBOnly(!planBOnly)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${
                  planBOnly ? 'bg-[#B3001B] border-[#B3001B] text-white' : 'bg-[#262626] border-[#333333] text-[#9E9B95]'
                }`}
              >
                Plan B (Cover Set) Filter
              </button>
            </div>

            {/* Strips List */}
            <div className="space-y-2">
              {schedule.items.map((item, idx) => {
                if (item.type === 'day') {
                  const dStats = shootDays.find((d) => d.dayNumber === item.dayNumber);
                  return (
                    <div key={item.id} className="flex items-center justify-between rounded-lg bg-[#262626] border-l-4 border-[#B3001B] px-4 py-2.5 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-white uppercase tracking-wider">SHOOT DAY {item.dayNumber}</span>
                        <input
                          type="date"
                          value={item.date || ''}
                          onChange={(e) =>
                            updateSchedule((sch) => ({
                              ...sch,
                              items: sch.items.map((x) => (x.id === item.id ? { ...x, date: e.target.value } : x))
                            }))
                          }
                          className="rounded bg-[#141414] border border-[#333333] px-2 py-0.5 text-[11px] text-[#7EA3CC]"
                        />
                        <span className="text-[#CCAD8F]">
                          {dStats?.sceneIds.length || 0} scenes • {formatEighths(dStats?.totalEighths || 0)} pgs
                        </span>
                      </div>
                      <button
                        onClick={() => updateSchedule((sch) => ({ ...sch, items: sch.items.filter((x) => x.id !== item.id) }))}
                        className="text-[#9E9B95] hover:text-[#B3001B]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                }

                if (item.type === 'banner') {
                  return (
                    <div key={item.id} className="flex items-center justify-between rounded-lg bg-[#1A1A1A] border border-dashed border-[#CCAD8F]/40 px-4 py-2 text-xs">
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) =>
                          updateSchedule((sch) => ({
                            ...sch,
                            items: sch.items.map((x) => (x.id === item.id ? { ...x, label: e.target.value } : x))
                          }))
                        }
                        className="bg-transparent font-semibold text-[#CCAD8F] outline-none flex-1"
                      />
                      <div className="flex items-center gap-1">
                        <button onClick={() => moveItem(idx, -1)} className="p-1 text-[#9E9B95] hover:text-white"><ArrowUp className="w-3.5 h-3.5" /></button>
                        <button onClick={() => moveItem(idx, 1)} className="p-1 text-[#9E9B95] hover:text-white"><ArrowDown className="w-3.5 h-3.5" /></button>
                        <button onClick={() => updateSchedule((sch) => ({ ...sch, items: sch.items.filter((x) => x.id !== item.id) }))} className="p-1 text-[#9E9B95] hover:text-[#B3001B]"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  );
                }

                const sc = scenes.find((s) => s.id === item.sceneId);
                if (!sc) return null;
                if (planBOnly && !item.isPlanB) return null;
                const st = getStripStyle(sc.intExt, sc.dayNight);
                const scCast = getSceneCastNames(sc.id);

                return (
                  <div
                    key={item.id}
                    style={{ backgroundColor: st.bg, color: st.text }}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-2.5 text-xs shadow-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-bold text-sm w-6">{sc.number}</span>
                      <span className="rounded px-1.5 py-0.5 text-[10px] font-bold" style={{ backgroundColor: st.badge }}>{sc.intExt}</span>
                      <span className="font-bold truncate" dir="auto">{sc.location}</span>
                      <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: st.badge }}>{sc.dayNight}</span>
                      {item.isPlanB && <span className="rounded bg-[#B3001B] px-1.5 py-0.5 text-[10px] font-bold text-white">PLAN B</span>}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] opacity-85 hidden sm:inline">Cast: {scCast.join(', ') || '—'}</span>
                      <span className="font-mono font-bold">{sc.lengthLabel}</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            updateSchedule((sch) => ({
                              ...sch,
                              items: sch.items.map((x) => (x.id === item.id ? { ...x, isPlanB: !x.isPlanB } : x))
                            }))
                          }
                          className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                          style={{ backgroundColor: st.badge }}
                          title="Toggle Cover Set / Plan B"
                        >
                          Cover
                        </button>
                        <button onClick={() => moveItem(idx, -1)} className="p-1 opacity-75 hover:opacity-100"><ArrowUp className="w-3.5 h-3.5" /></button>
                        <button onClick={() => moveItem(idx, 1)} className="p-1 opacity-75 hover:opacity-100"><ArrowDown className="w-3.5 h-3.5" /></button>
                        <button
                          onClick={() =>
                            updateSchedule((sch) => ({
                              ...sch,
                              items: sch.items.filter((x) => x.id !== item.id),
                              boneyard: [...(sch.boneyard || []), sc.id]
                            }))
                          }
                          className="p-1 opacity-75 hover:opacity-100"
                          title="Move to Boneyard"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Boneyard / Unscheduled Scenes */}
            {(schedule.boneyard?.length > 0 || unplacedScenes.length > 0) && (
              <div className="mt-6 rounded-xl border border-dashed border-[#333333] bg-[#1A1A1A] p-4 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#9E9B95]">Boneyard (Unscheduled Scenes)</div>
                {[...(schedule.boneyard || []), ...unplacedScenes.map((s) => s.id)].map((sid) => {
                  const sc = scenes.find((s) => s.id === sid);
                  if (!sc) return null;
                  return (
                    <div key={sid} className="flex items-center justify-between rounded bg-[#262626] px-3 py-2 text-xs">
                      <span dir="auto">Scene {sc.number}: {sc.heading}</span>
                      <button
                        onClick={() =>
                          updateSchedule((sch) => ({
                            ...sch,
                            boneyard: (sch.boneyard || []).filter((id) => id !== sid),
                            items: [...sch.items, { id: uid(), type: 'scene', sceneId: sid, isPlanB: false }]
                          }))
                        }
                        className="rounded bg-[#255C99] px-2.5 py-1 text-[11px] text-white"
                      >
                        + Schedule
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4B. DOOD MATRIX */}
      {subTab === 'dood' && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-5xl mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#EAE6DF]">Day Out of Days (DOOD) Matrix</h3>
                <p className="text-xs text-[#9E9B95]">Auto-calculated from Stripboard Shoot Days & Scene Cast.</p>
              </div>
              <label className="flex items-center gap-2 rounded-lg bg-[#262626] border border-[#333333] px-3 py-1.5 text-xs cursor-pointer">
                <input type="checkbox" checked={indieMode} onChange={(e) => setIndieMode(e.target.checked)} className="accent-[#255C99]" />
                Indie / Low-Budget Mode (No Paid Hold Days)
              </label>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#333333] bg-[#262626]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#333333] bg-[#1A1A1A] text-[10px] uppercase text-[#CCAD8F]">
                  <tr>
                    <th className="px-4 py-3">Cast Member</th>
                    {shootDays.map((d) => (
                      <th key={d.dayNumber} className="px-3 py-3 text-center">Day {d.dayNumber}</th>
                    ))}
                    <th className="px-3 py-3 text-center">Work Days</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#333333]">
                  {(project.castDirectory || []).map((cm) => {
                    const workIndices = shootDays
                      .map((d, i) => (d.sceneIds.some((sid) => getSceneCastNames(sid).includes(cm.character.toUpperCase())) ? i : -1))
                      .filter((i) => i !== -1);
                    const first = workIndices[0];
                    const last = workIndices[workIndices.length - 1];

                    return (
                      <tr key={cm.id}>
                        <td className="px-4 py-2.5 font-semibold" dir="auto">
                          <span className="mr-2 rounded bg-[#141414] px-1.5 py-0.5 text-[10px] text-[#7EA3CC]">#{cm.castId}</span>
                          {cm.character} <span className="text-[#9E9B95] font-normal">({cm.actor})</span>
                        </td>
                        {shootDays.map((d, idx) => {
                          const works = workIndices.includes(idx);
                          let code = '';
                          if (works) {
                            if (first === last) code = 'SWF';
                            else if (idx === first) code = 'SW';
                            else if (idx === last) code = 'WF';
                            else code = 'W';
                          } else if (!indieMode && first !== undefined && idx > first && idx < last) {
                            code = 'H';
                          }
                          return (
                            <td key={d.dayNumber} className="px-3 py-2.5 text-center">
                              {code ? (
                                <span
                                  className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold ${
                                    code === 'H' ? 'bg-[#CCAD8F]/25 text-[#CCAD8F]' : 'bg-[#255C99] text-white'
                                  }`}
                                >
                                  {code}
                                </span>
                              ) : (
                                <span className="text-[#9E9B95]/30">—</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="px-3 py-2.5 text-center font-bold text-[#CCAD8F]">{workIndices.length}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4C. CALL SHEET & DAILY SIDES */}
      {subTab === 'callsheet' && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-5xl mx-auto space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#333333] bg-[#262626] p-4">
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold uppercase text-[#CCAD8F]">Shoot Day:</label>
                <select
                  value={selectedDayNum}
                  onChange={(e) => setSelectedDayNum(Number(e.target.value))}
                  className="rounded-lg bg-[#141414] border border-[#333333] px-3 py-1.5 text-xs text-white"
                >
                  {shootDays.map((d) => (
                    <option key={d.dayNumber} value={d.dayNumber}>
                      Day {d.dayNumber} ({d.date || 'TBD'}) — {d.sceneIds.length} scenes
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenPrint('callsheet', selectedDayNum)}
                  className="flex items-center gap-1.5 rounded-lg bg-[#255C99] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2f6eb5]"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / PDF Call Sheet
                </button>
                <button
                  onClick={() => onOpenPrint('sides', selectedDayNum)}
                  className="flex items-center gap-1.5 rounded-lg bg-[#B3001B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#cc001f]"
                >
                  <FileText className="w-3.5 h-3.5" /> Generate Daily Sides
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#333333] bg-[#262626] p-4 space-y-3 text-xs">
                <div className="font-bold uppercase tracking-wider text-[#CCAD8F]">Day Logistics & Safety</div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] text-[#9E9B95]">Crew Call</label>
                    <input type="text" value={csData.crewCall} onChange={(e) => updateCallSheetField('crewCall', e.target.value)} className="w-full mt-1 rounded bg-[#141414] border border-[#333333] px-2 py-1.5" />
                  </div>
                  <div>
                    <label className="text-[10px] text-[#9E9B95]">Sunrise</label>
                    <input type="text" value={csData.sunrise} onChange={(e) => updateCallSheetField('sunrise', e.target.value)} className="w-full mt-1 rounded bg-[#141414] border border-[#333333] px-2 py-1.5" />
                  </div>
                  <div>
                    <label className="text-[10px] text-[#9E9B95]">Sunset</label>
                    <input type="text" value={csData.sunset} onChange={(e) => updateCallSheetField('sunset', e.target.value)} className="w-full mt-1 rounded bg-[#141414] border border-[#333333] px-2 py-1.5" />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-[#9E9B95]">Location Name & Address</label>
                  <input type="text" value={csData.locationAddress} onChange={(e) => updateCallSheetField('locationAddress', e.target.value)} dir="auto" className="w-full mt-1 rounded bg-[#141414] border border-[#333333] px-2.5 py-1.5" />
                </div>
                <div>
                  <label className="text-[10px] text-[#9E9B95]">Weather & Parking</label>
                  <input type="text" value={csData.weather} onChange={(e) => updateCallSheetField('weather', e.target.value)} dir="auto" className="w-full mt-1 rounded bg-[#141414] border border-[#333333] px-2.5 py-1.5" />
                </div>
                <div>
                  <label className="text-[10px] text-[#B3001B] font-bold">Nearest Hospital & Emergency</label>
                  <input type="text" value={csData.hospital} onChange={(e) => updateCallSheetField('hospital', e.target.value)} dir="auto" className="w-full mt-1 rounded bg-[#141414] border border-[#B3001B]/40 px-2.5 py-1.5" />
                </div>
                <div>
                  <label className="text-[10px] text-[#9E9B95]">General / Safety Notes</label>
                  <textarea rows={2} value={csData.notes} onChange={(e) => updateCallSheetField('notes', e.target.value)} dir="auto" className="w-full mt-1 rounded bg-[#141414] border border-[#333333] px-2.5 py-1.5" />
                </div>
              </div>

              <div className="rounded-xl border border-[#333333] bg-[#262626] p-4 space-y-3 text-xs">
                <div className="font-bold uppercase tracking-wider text-[#7EA3CC]">Scheduled Scenes — Day {activeDayObj?.dayNumber}</div>
                <div className="space-y-2">
                  {(activeDayObj?.sceneIds || []).map((sid) => {
                    const sc = scenes.find((s) => s.id === sid);
                    if (!sc) return null;
                    return (
                      <div key={sid} className="rounded-lg bg-[#1A1A1A] border border-[#333333] p-2.5 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-[#CCAD8F]" dir="auto">Scene {sc.number}: {sc.heading}</div>
                          <div className="text-[11px] text-[#9E9B95]">Cast: {getSceneCastNames(sc.id).join(', ') || '—'}</div>
                        </div>
                        <span className="font-mono text-[#7EA3CC]">{sc.lengthLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4D. CAST & CREW DIRECTORY */}
      {subTab === 'directory' && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Cast */}
            <div className="rounded-xl border border-[#333333] bg-[#262626] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#CCAD8F]">Cast Directory</h3>
                <button
                  onClick={() => {
                    const chars = extractCharacters(project.blocks);
                    const existing = new Set((project.castDirectory || []).map((c) => c.character.toUpperCase()));
                    const toAdd = chars
                      .filter((ch) => !existing.has(ch.toUpperCase()))
                      .map((ch, i) => ({
                        id: uid(),
                        castId: String((project.castDirectory?.length || 0) + i + 1),
                        character: ch,
                        actor: 'TBD',
                        phone: '',
                        email: '',
                        callTime: '08:00',
                        status: 'Pending'
                      }));
                    if (toAdd.length > 0) {
                      onUpdateProject((p) => ({ ...p, castDirectory: [...(p.castDirectory || []), ...toAdd] }));
                      showToast(`Synced ${toAdd.length} cast member(s) from script`);
                    } else {
                      showToast('All script characters are already in directory');
                    }
                  }}
                  className="rounded bg-[#255C99] px-2.5 py-1 text-[11px] font-medium text-white"
                >
                  Sync from Script
                </button>
              </div>
              <div className="space-y-2">
                {(project.castDirectory || []).map((cm) => (
                  <div key={cm.id} className="grid grid-cols-12 gap-2 rounded-lg bg-[#1A1A1A] p-2.5 text-xs items-center">
                    <input value={cm.character} onChange={(e) => onUpdateProject((p) => ({ ...p, castDirectory: p.castDirectory.map((x) => (x.id === cm.id ? { ...x, character: e.target.value } : x)) }))} className="col-span-4 bg-transparent font-bold text-[#CCAD8F] outline-none" dir="auto" />
                    <input value={cm.actor} onChange={(e) => onUpdateProject((p) => ({ ...p, castDirectory: p.castDirectory.map((x) => (x.id === cm.id ? { ...x, actor: e.target.value } : x)) }))} placeholder="Actor Name" className="col-span-4 bg-transparent text-[#EAE6DF] outline-none" dir="auto" />
                    <input value={cm.phone} onChange={(e) => onUpdateProject((p) => ({ ...p, castDirectory: p.castDirectory.map((x) => (x.id === cm.id ? { ...x, phone: e.target.value } : x)) }))} placeholder="Phone" className="col-span-3 bg-transparent text-[#9E9B95] outline-none" />
                    <button onClick={() => onUpdateProject((p) => ({ ...p, castDirectory: p.castDirectory.filter((x) => x.id !== cm.id) }))} className="col-span-1 text-[#9E9B95] hover:text-[#B3001B]"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>

            {/* Crew */}
            <div className="rounded-xl border border-[#333333] bg-[#262626] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#7EA3CC]">Crew Directory</h3>
                <button
                  onClick={() =>
                    onUpdateProject((p) => ({
                      ...p,
                      crewDirectory: [...(p.crewDirectory || []), { id: uid(), name: 'New Crew', role: 'Role', dept: 'Production', phone: '', email: '', callTime: '08:00' }]
                    }))
                  }
                  className="rounded bg-[#262626] border border-[#333333] px-2.5 py-1 text-[11px] text-[#EAE6DF] hover:bg-[#333333]"
                >
                  + Add Crew
                </button>
              </div>
              <div className="space-y-2">
                {(project.crewDirectory || []).map((cr) => (
                  <div key={cr.id} className="grid grid-cols-12 gap-2 rounded-lg bg-[#1A1A1A] p-2.5 text-xs items-center">
                    <input value={cr.name} onChange={(e) => onUpdateProject((p) => ({ ...p, crewDirectory: p.crewDirectory.map((x) => (x.id === cr.id ? { ...x, name: e.target.value } : x)) }))} className="col-span-4 bg-transparent font-bold text-[#EAE6DF] outline-none" dir="auto" />
                    <input value={cr.role} onChange={(e) => onUpdateProject((p) => ({ ...p, crewDirectory: p.crewDirectory.map((x) => (x.id === cr.id ? { ...x, role: e.target.value } : x)) }))} className="col-span-4 bg-transparent text-[#7EA3CC] outline-none" dir="auto" />
                    <input value={cr.phone} onChange={(e) => onUpdateProject((p) => ({ ...p, crewDirectory: p.crewDirectory.map((x) => (x.id === cr.id ? { ...x, phone: e.target.value } : x)) }))} placeholder="Phone" className="col-span-3 bg-transparent text-[#9E9B95] outline-none" />
                    <button onClick={() => onUpdateProject((p) => ({ ...p, crewDirectory: p.crewDirectory.filter((x) => x.id !== cr.id) }))} className="col-span-1 text-[#9E9B95] hover:text-[#B3001B]"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION: PIXEL SCRIPT v2.0
// ============================================================================

export default function App() {
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Load error:', e);
    }
    return INITIAL_PROJECTS;
  });

  const [activeProjectId, setActiveProjectId] = useState(() => projects[0]?.id || INITIAL_PROJECTS[0].id);
  const [activeStep, setActiveStep] = useState('script'); // 'script' | 'breakdown' | 'visuals' | 'schedule' | 'slate'
  const [visualsSubTab, setVisualsSubTab] = useState('shots'); // 'shots' | 'floorplan' | 'animatic'
  const [paperTheme, setPaperTheme] = useState('dark');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Menus & Modals
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [backupMenuOpen, setBackupMenuOpen] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  // Print state
  const [printMode, setPrintMode] = useState('screenplay'); // 'screenplay' | 'callsheet' | 'sides' | 'visualdeck'
  const [printDayNum, setPrintDayNum] = useState(1);

  // Script editor states
  const [focusedBlockId, setFocusedBlockId] = useState(null);
  const [compareBlockId, setCompareBlockId] = useState(null);
  const [scriptSelection, setScriptSelection] = useState(null); // { text, sceneId, x, y }
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const blockRefs = useRef({});

  // Breakdown states
  const [selectedBreakdownSceneId, setSelectedBreakdownSceneId] = useState(null);
  const [breakdownRightTab, setBreakdownRightTab] = useState('scene');
  const [selectionPopover, setSelectionPopover] = useState(null);
  const [hiddenText, setHiddenText] = useState('');
  const [hiddenCat, setHiddenCat] = useState('props');
  const [newCatName, setNewCatName] = useState('');

  // Visuals states
  const [selectedVisualSceneId, setSelectedVisualSceneId] = useState(null);
  const [showVisualScript, setShowVisualScript] = useState(true);
  const [visualSelection, setVisualSelection] = useState(null); // { text, sceneId }
  const [highlightedShotId, setHighlightedShotId] = useState(null);
  const [customLensShotIds, setCustomLensShotIds] = useState({});
  const [shotFilter, setShotFilter] = useState('all'); // 'all' | 'master' | 'Setup A' ...
  const [groupBySetup, setGroupBySetup] = useState(false);
  const [sketchModalShot, setSketchModalShot] = useState(null);
  const [moodLightboxShotId, setMoodLightboxShotId] = useState(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch (e) {
      console.warn('Storage quota warning:', e);
    }
  }, [projects]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0],
    [projects, activeProjectId]
  );

  const isRTL = activeProject.language === 'FA';
  const scenes = useMemo(() => extractScenes(activeProject.blocks), [activeProject.blocks]);
  const characters = useMemo(() => extractCharacters(activeProject.blocks), [activeProject.blocks]);
  const allCategories = useMemo(
    () => [...DEFAULT_CATEGORIES, ...(activeProject.customCategories || [])],
    [activeProject.customCategories]
  );

  useEffect(() => {
    if (scenes.length > 0) {
      if (!scenes.some((s) => s.id === selectedBreakdownSceneId)) setSelectedBreakdownSceneId(scenes[0].id);
      if (!scenes.some((s) => s.id === selectedVisualSceneId)) setSelectedVisualSceneId(scenes[0].id);
    }
  }, [scenes, activeProjectId, selectedBreakdownSceneId, selectedVisualSceneId]);

  const updateProject = useCallback(
    (updater) => {
      setProjects((prev) => prev.map((p) => (p.id === activeProject.id ? updater(p) : p)));
    },
    [activeProject.id]
  );

  // Pipeline completion indicators
  const totalEighths = scenes.reduce((a, s) => a + s.eighths, 0);
  const stepProgress = {
    script: scenes.length > 0,
    breakdown: (activeProject.breakdownTags?.length || 0) > 0,
    visuals: (activeProject.shots?.length || 0) > 0,
    schedule: (activeProject.schedule?.items?.length || 0) > 0,
    slate: (activeProject.takes?.length || 0) > 0
  };

  // ==========================================================================
  // PROJECT & EXPORT HANDLERS
  // ==========================================================================

  const handleCreateProject = () => {
    const sid = uid();
    const newProj = {
      id: uid(),
      title: 'UNTITLED FILM',
      author: 'Writer',
      director: 'Director',
      dp: 'DP',
      language: activeProject.language,
      customCategories: [],
      blocks: [
        { id: sid, type: 'scene', text: activeProject.language === 'FA' ? 'داخلی. لوکیشن - روز' : 'INT. LOCATION - DAY' },
        { id: uid(), type: 'action', text: '' }
      ],
      breakdownTags: [],
      shots: [],
      floorPlans: {},
      schedule: { items: [{ id: uid(), type: 'day', dayNumber: 1, date: '' }, { id: uid(), type: 'scene', sceneId: sid, isPlanB: false }], boneyard: [], callSheets: {} },
      castDirectory: [],
      crewDirectory: [],
      takes: [],
      ditRolls: [{ id: uid(), roll: 'A001', driveA: false, driveB: false, verified: false, notes: '' }]
    };
    setProjects((prev) => [newProj, ...prev]);
    setActiveProjectId(newProj.id);
    setProjectMenuOpen(false);
    showToast('New project created');
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(projects, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pixel-script-v2-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMenuOpen(false);
    showToast('Project backup exported (.json)');
  };

  const handleExportFountain = () => {
    const text = exportFountainText(activeProject);
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.title}.fountain`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMenuOpen(false);
    showToast('Exported .fountain screenplay');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].blocks) {
          setProjects(parsed);
          setActiveProjectId(parsed[0].id);
          showToast(`Imported ${parsed.length} project(s)`);
        } else {
          showToast('Invalid backup file');
        }
      } catch {
        showToast('Failed to parse JSON');
      }
    };
    reader.readAsText(file);
    setBackupMenuOpen(false);
  };

  const triggerPrintMode = (mode, dayNum = 1) => {
    setPrintMode(mode);
    setPrintDayNum(dayNum);
    setBackupMenuOpen(false);
    setTimeout(() => window.print(), 160);
  };

  // ==========================================================================
  // SCRIPT EDITOR HANDLERS
  // ==========================================================================

  const focusBlock = (id) => {
    setTimeout(() => {
      const el = blockRefs.current[id];
      if (el) el.focus();
    }, 10);
  };

  const pushHistory = useCallback((blocksSnapshot) => {
    setUndoStack((prev) => [...prev.slice(-39), blocksSnapshot]);
    setRedoStack([]);
  }, []);

  const updateBlocksWithHistory = useCallback(
    (blocksUpdater) => {
      updateProject((p) => {
        pushHistory(p.blocks);
        return { ...p, blocks: blocksUpdater(p.blocks) };
      });
    },
    [updateProject, pushHistory]
  );

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prevBlocks = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, activeProject.blocks]);
    updateProject((p) => ({ ...p, blocks: prevBlocks }));
    showToast('Undone');
  }, [undoStack, activeProject.blocks, updateProject, showToast]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const nextBlocks = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((s) => [...s, activeProject.blocks]);
    updateProject((p) => ({ ...p, blocks: nextBlocks }));
    showToast('Redone');
  }, [redoStack, activeProject.blocks, updateProject, showToast]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (activeStep !== 'script') return;
      if (e.key === 'Escape') {
        setFocusedBlockId(null);
        setScriptSelection(null);
        setCompareBlockId(null);
        if (document.activeElement && document.activeElement.tagName === 'TEXTAREA') {
          document.activeElement.blur();
        }
        window.getSelection()?.removeAllRanges();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStep, handleUndo, handleRedo]);

  const handleEditorBackdropMouseDown = (e) => {
    if (!e.target.closest('[data-script-block]') && !e.target.closest('[data-floating-bar]')) {
      setFocusedBlockId(null);
      setScriptSelection(null);
      setCompareBlockId(null);
      if (document.activeElement && document.activeElement.tagName === 'TEXTAREA') {
        document.activeElement.blur();
      }
      window.getSelection()?.removeAllRanges();
    }
  };

  const updateBlockText = (blockId, newText) => {
    updateProject((p) => ({
      ...p,
      blocks: p.blocks.map((b) => {
        if (b.id !== blockId) return b;
        if (b.type === 'dialogue') {
          const alts = [...(b.alternates || [b.text || ''])];
          const idx = b.activeAltIndex || 0;
          alts[idx] = newText;
          return { ...b, text: newText, alternates: alts };
        }
        return { ...b, text: newText };
      })
    }));
  };

  const changeBlockType = (blockId, newType) => {
    updateBlocksWithHistory((blocks) =>
      blocks.map((b) => {
        if (b.id !== blockId || b.type === 'dual') return b;
        if (newType === 'dialogue') {
          return {
            ...b,
            type: newType,
            alternates: b.alternates && b.alternates.length > 0 ? b.alternates : [b.text || ''],
            activeAltIndex: b.activeAltIndex || 0
          };
        }
        return { ...b, type: newType };
      })
    );
  };

  const insertBlockAfter = (afterId, newType = 'action') => {
    const newId = uid();
    const newBlock =
      newType === 'dual'
        ? {
            id: newId,
            type: 'dual',
            left: { character: '', parenthetical: '', dialogue: '' },
            right: { character: '', parenthetical: '', dialogue: '' }
          }
        : newType === 'dialogue'
        ? { id: newId, type: 'dialogue', text: '', alternates: [''], activeAltIndex: 0 }
        : { id: newId, type: newType, text: '' };

    updateBlocksWithHistory((blocks) => {
      const idx = afterId ? blocks.findIndex((b) => b.id === afterId) : blocks.length - 1;
      const insertAt = idx === -1 ? blocks.length : idx + 1;
      const next = [...blocks];
      next.splice(insertAt, 0, newBlock);
      return next;
    });
    setFocusedBlockId(newId);
    if (newType !== 'dual') focusBlock(newId);
  };

  const deleteBlock = (blockId) => {
    let prevFocusId = null;
    updateBlocksWithHistory((blocks) => {
      if (blocks.length <= 1) {
        return blocks.map((b) =>
          b.id === blockId
            ? b.type === 'dual'
              ? { id: b.id, type: 'action', text: '' }
              : { ...b, text: '' }
            : b
        );
      }
      const idx = blocks.findIndex((b) => b.id === blockId);
      const next = blocks.filter((b) => b.id !== blockId);
      prevFocusId = next[Math.max(0, idx - 1)]?.id || null;
      return next;
    });
    setFocusedBlockId(prevFocusId);
    if (prevFocusId) focusBlock(prevFocusId);
    showToast('Block deleted');
  };

  const moveBlock = (blockId, direction) => {
    updateBlocksWithHistory((blocks) => {
      const idx = blocks.findIndex((b) => b.id === blockId);
      const target = idx + direction;
      if (idx === -1 || target < 0 || target >= blocks.length) return blocks;
      const next = [...blocks];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const splitDualBlock = (blockId) => {
    updateBlocksWithHistory((blocks) => {
      const idx = blocks.findIndex((b) => b.id === blockId);
      if (idx === -1) return blocks;
      const b = blocks[idx];
      if (b.type !== 'dual') return blocks;
      const expanded = [];
      ['left', 'right'].forEach((side) => {
        const s = b[side] || {};
        if (s.character?.trim() || s.dialogue?.trim()) {
          expanded.push({ id: uid(), type: 'character', text: s.character || '' });
          if (s.parenthetical?.trim()) {
            expanded.push({ id: uid(), type: 'parenthetical', text: s.parenthetical });
          }
          expanded.push({
            id: uid(),
            type: 'dialogue',
            text: s.dialogue || '',
            alternates: [s.dialogue || ''],
            activeAltIndex: 0
          });
        }
      });
      if (expanded.length === 0) {
        expanded.push({ id: uid(), type: 'action', text: '' });
      }
      const next = [...blocks];
      next.splice(idx, 1, ...expanded);
      return next;
    });
    showToast('Split Dual Dialogue into normal blocks');
  };

  const handleScriptBlockMouseUp = (blockId) => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      setScriptSelection(null);
      return;
    }
    const text = sel.toString().trim();
    if (!text || text.length > 180) {
      setScriptSelection(null);
      return;
    }
    const ownerScene = scenes.find((sc) => sc.blocks.some((b) => b.id === blockId)) || scenes[0];
    if (!ownerScene) return;
    try {
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      setScriptSelection({
        text,
        sceneId: ownerScene.id,
        x: rect.left + rect.width / 2,
        y: rect.top
      });
    } catch {
      setScriptSelection(null);
    }
  };

  const handleAddShot = (sceneId, overrides = {}) => {
    if (!sceneId) return null;
    const sc = scenes.find((s) => s.id === sceneId);
    const existingCount = activeProject.shots.filter((s) => s.sceneId === sceneId).length;
    const letter = String.fromCharCode(65 + (existingCount % 26));
    const newShot = {
      id: uid(),
      sceneId,
      shotNumber: `${sc?.number || 1}${letter}`,
      isMaster: existingCount === 0,
      setupGroup: 'Setup A',
      size: 'MS',
      angle: 'Eye Level',
      movement: 'Static',
      lens: '35mm',
      audio: 'SYNC',
      durationSec: 4,
      linkedQuote: '',
      notes: '',
      done: false,
      storyboard: null,
      moodRefs: [],
      ...overrides
    };
    updateProject((p) => ({ ...p, shots: [...p.shots, newShot] }));
    showToast(`Added Shot ${newShot.shotNumber}`);
    return newShot.id;
  };

  const focusShotCard = (shotId) => {
    if (!shotId) return;
    setHighlightedShotId(shotId);
    setTimeout(() => {
      document.getElementById(`shot-card-${shotId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    setTimeout(() => {
      setHighlightedShotId((curr) => (curr === shotId ? null : curr));
    }, 1800);
  };

  const createShotFromScriptSelection = () => {
    if (!scriptSelection) return;
    handleAddShot(scriptSelection.sceneId, { linkedQuote: scriptSelection.text });
    setScriptSelection(null);
    window.getSelection()?.removeAllRanges();
  };

  const handleVisualScriptMouseUp = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      setVisualSelection(null);
      return;
    }
    const text = sel.toString().replace(/\s+/g, ' ').trim();
    if (!text || !selectedVisualScene) {
      setVisualSelection(null);
      return;
    }
    setVisualSelection({ text: text.slice(0, 600), sceneId: selectedVisualScene.id });
  };

  const createShotFromVisualSelection = () => {
    if (!visualSelection) return;
    const newId = handleAddShot(visualSelection.sceneId, { linkedQuote: visualSelection.text });
    setVisualSelection(null);
    window.getSelection()?.removeAllRanges();
    focusShotCard(newId);
  };

  const renderVisualLinkedText = (text, sceneShots) => {
    if (!text) return null;
    const quotedShots = sceneShots.filter((s) => s.linkedQuote && s.linkedQuote.trim().length > 0);
    if (quotedShots.length === 0) return text;

    // Collect exact substrings that appear inside this block
    const quoteMap = new Map();
    quotedShots.forEach((s) => {
      const q = s.linkedQuote.trim();
      if (text.toLowerCase().includes(q.toLowerCase())) {
        const key = q.toLowerCase();
        if (!quoteMap.has(key)) quoteMap.set(key, { quote: q, shots: [] });
        quoteMap.get(key).shots.push(s);
      }
    });

    if (quoteMap.size === 0) return text;
    const entries = Array.from(quoteMap.values()).sort((a, b) => b.quote.length - a.quote.length);
    const regex = new RegExp(`(${entries.map((e) => e.quote.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');

    return text.split(regex).map((part, idx) => {
      const match = entries.find((e) => e.quote.toLowerCase() === part.toLowerCase());
      if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;
      return (
        <span
          key={idx}
          onClick={(e) => {
            if (window.getSelection()?.toString().trim()) return;
            e.stopPropagation();
            focusShotCard(match.shots[0].id);
          }}
          className="rounded px-0.5 cursor-pointer transition hover:bg-[#255C99]/40"
          style={{ backgroundColor: 'rgba(126, 163, 204, 0.2)', borderBottom: '2px solid #7EA3CC' }}
          title={`Linked to Shot ${match.shots.map((s) => s.shotNumber).join(', ')} — Click to jump`}
        >
          {part}
          <span className="inline-flex items-center gap-0.5 mx-1 align-middle font-sans">
            {match.shots.map((s) => (
              <span
                key={s.id}
                onClick={(e) => {
                  e.stopPropagation();
                  focusShotCard(s.id);
                }}
                className="rounded bg-[#255C99] px-1 py-0.2 text-[9px] font-bold text-white hover:bg-[#B3001B]"
              >
                {s.shotNumber}
              </span>
            ))}
          </span>
        </span>
      );
    });
  };

  const updateShot = (shotId, field, val) => {
    updateProject((p) => ({
      ...p,
      shots: p.shots.map((s) => (s.id === shotId ? { ...s, [field]: val } : s))
    }));
  };

  const handleAddMoodFiles = async (shotId, fileList) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const newRefs = [];
    for (const file of files) {
      try {
        const src = await compressImageFile(file);
        newRefs.push({ id: uid(), src, caption: '', tag: 'Lighting Ref' });
      } catch (err) {
        console.warn('Mood image upload skipped:', err);
      }
    }
    if (newRefs.length > 0) {
      updateProject((p) => ({
        ...p,
        shots: p.shots.map((s) =>
          s.id === shotId ? { ...s, moodRefs: [...(s.moodRefs || []), ...newRefs] } : s
        )
      }));
      showToast(`Added ${newRefs.length} mood reference(s)`);
    }
  };

  const handleAddMoodUrl = (shotId, url, tag = 'Lighting Ref') => {
    updateProject((p) => ({
      ...p,
      shots: p.shots.map((s) =>
        s.id === shotId ? { ...s, moodRefs: [...(s.moodRefs || []), { id: uid(), src: url, caption: '', tag }] } : s
      )
    }));
  };

  const handleUpdateMoodRef = (shotId, refId, field, val) => {
    updateProject((p) => ({
      ...p,
      shots: p.shots.map((s) =>
        s.id === shotId
          ? { ...s, moodRefs: (s.moodRefs || []).map((r) => (r.id === refId ? { ...r, [field]: val } : r)) }
          : s
      )
    }));
  };

  const handleDeleteMoodRef = (shotId, refId) => {
    updateProject((p) => ({
      ...p,
      shots: p.shots.map((s) =>
        s.id === shotId ? { ...s, moodRefs: (s.moodRefs || []).filter((r) => r.id !== refId) } : s
      )
    }));
  };

  // ==========================================================================
  // BREAKDOWN HELPERS
  // ==========================================================================

  const selectedBreakdownScene = scenes.find((s) => s.id === selectedBreakdownSceneId) || scenes[0];
  const selectedVisualScene = scenes.find((s) => s.id === selectedVisualSceneId) || scenes[0];
  const activeMoodShot = activeProject.shots.find((s) => s.id === moodLightboxShotId);

  const addBreakdownTag = (sceneId, text, category, blockId = null, isHidden = false) => {
    if (!sceneId || !text.trim()) return;
    const clean = text.trim();
    const exists = activeProject.breakdownTags.some(
      (t) => t.sceneId === sceneId && t.text.toLowerCase() === clean.toLowerCase() && t.category === category
    );
    if (exists) { setSelectionPopover(null); return; }
    updateProject((p) => ({
      ...p,
      breakdownTags: [...p.breakdownTags, { id: uid(), sceneId, blockId, text: clean, category, isHidden }]
    }));
    setSelectionPopover(null);
    window.getSelection()?.removeAllRanges();
  };

  const renderHighlightedText = (text, sceneTags) => {
    if (!text) return null;
    const applicable = sceneTags.filter((t) => !t.isHidden && t.text.length > 0);
    if (applicable.length === 0) return text;
    const sorted = [...applicable].sort((a, b) => b.text.length - a.text.length);
    const regex = new RegExp(`(${sorted.map((t) => t.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
    return text.split(regex).map((part, i) => {
      const match = sorted.find((t) => t.text.toLowerCase() === part.toLowerCase());
      if (!match) return <React.Fragment key={i}>{part}</React.Fragment>;
      const cat = allCategories.find((c) => c.id === match.category) || DEFAULT_CATEGORIES[0];
      return (
        <span
          key={i}
          onClick={(e) => {
            e.stopPropagation();
            updateProject((p) => ({ ...p, breakdownTags: p.breakdownTags.filter((t) => t.id !== match.id) }));
          }}
          title={`${cat.label} — Click to untag`}
          className="cursor-pointer rounded px-1 py-0.5 font-medium"
          style={{ backgroundColor: cat.bg, borderBottom: `2px solid ${cat.color}` }}
        >
          {part}
        </span>
      );
    });
  };

  const scriptFontFamily = isRTL ? "'Vazirmatn', sans-serif" : "'Courier Prime', 'Courier New', monospace";
  const auditReport = useMemo(() => runScriptAudit(activeProject.blocks), [activeProject.blocks]);

  const visualSceneShots = activeProject.shots
    .filter((s) => s.sceneId === selectedVisualScene?.id)
    .filter((s) => (shotFilter === 'all' ? true : shotFilter === 'master' ? s.isMaster : s.setupGroup === shotFilter));

  const allVisualSceneShots = activeProject.shots.filter((s) => s.sceneId === selectedVisualScene?.id);

  const groupedVisualShots = useMemo(() => {
    if (!groupBySetup) return [{ group: null, shots: visualSceneShots }];
    const map = new Map();
    visualSceneShots.forEach((sh) => {
      const g = sh.setupGroup || 'Setup A';
      if (!map.has(g)) map.set(g, []);
      map.get(g).push(sh);
    });
    return Array.from(map.entries()).map(([group, shots]) => ({ group, shots }));
  }, [groupBySetup, visualSceneShots]);

  return (
    <div className="min-h-screen bg-[#141414] text-[#EAE6DF] flex flex-col selection:bg-[#255C99]/50 selection:text-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Inter:wght@400;500;600;700&family=Vazirmatn:wght@400;500;600;700&display=swap');
        body { font-family: 'Inter', sans-serif; background: #141414; color: #EAE6DF; margin: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #141414; }
        ::-webkit-scrollbar-thumb { background: #333333; border-radius: 3px; }
        .print-only { display: none; }
        @media print {
          @page { size: A4; margin: 0.85in 0.9in; }
          body, html { background: #FFF !important; color: #000 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          .no-print { display: none !important; }
          .print-only { display: block !important; background: #FFF !important; color: #000 !important; }
        }
      `}</style>

      {/* ====================================================================
          MAIN APP SHELL
      ==================================================================== */}
      <div className="no-print flex flex-col h-screen overflow-hidden">
        {/* TOP COMPACT HEADER + 5-STEP GUIDED PIPELINE */}
        <header className="shrink-0 border-b border-[#333333] bg-[#1A1A1A] px-3 sm:px-4 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Left: Brand + Project Switcher + LTR/RTL */}
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2 pr-2 border-r border-[#333333]">
                <div className="h-7 w-7 rounded-lg bg-[#262626] border border-[#CCAD8F]/30 flex items-center justify-center">
                  <div className="h-3.5 w-3.5 rounded-sm bg-[#B3001B]" />
                </div>
                <span className="hidden sm:inline text-xs font-bold tracking-wider text-[#EAE6DF]">
                  PIXEL <span className="text-[#CCAD8F]">SCRIPT</span>
                </span>
              </div>

              <div className="relative flex items-center gap-1">
                <input
                  value={activeProject.title}
                  onChange={(e) => updateProject((p) => ({ ...p, title: e.target.value }))}
                  dir="auto"
                  className="w-28 sm:w-36 rounded bg-transparent px-1.5 py-1 text-xs font-semibold hover:bg-[#262626] focus:bg-[#262626] outline-none"
                />
                <button
                  onClick={() => setProjectMenuOpen(!projectMenuOpen)}
                  className="rounded bg-[#262626] p-1.5 text-[#CCAD8F] hover:bg-[#333333]"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                </button>
                {projectMenuOpen && (
                  <div className="absolute left-0 top-full mt-2 w-64 rounded-xl border border-[#333333] bg-[#262626] p-2 shadow-2xl z-50">
                    <div className="flex items-center justify-between pb-2 mb-1 border-b border-[#333333]">
                      <span className="text-[10px] font-bold uppercase text-[#9E9B95]">Projects</span>
                      <button onClick={handleCreateProject} className="rounded bg-[#B3001B] px-2 py-0.5 text-[10px] font-bold text-white">+ New</button>
                    </div>
                    {projects.map((p) => (
                      <div key={p.id} className={`flex items-center justify-between rounded-lg px-2 py-1.5 text-xs ${p.id === activeProject.id ? 'bg-[#1A1A1A] text-[#CCAD8F] font-bold' : 'hover:bg-[#333333]'}`}>
                        <button onClick={() => { setActiveProjectId(p.id); setProjectMenuOpen(false); }} className="flex-1 text-left truncate flex items-center gap-1.5">
                          <span className="rounded bg-[#141414] px-1 text-[9px] text-[#7EA3CC]">{p.language}</span>
                          <span className="truncate" dir="auto">{p.title}</span>
                        </button>
                        {projects.length > 1 && (
                          <button onClick={() => { setProjects((prev) => prev.filter((x) => x.id !== p.id)); if (activeProjectId === p.id) setActiveProjectId(projects.find((x) => x.id !== p.id).id); }} className="text-[#9E9B95] hover:text-[#B3001B] p-1">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="hidden md:flex items-center rounded-md bg-[#141414] p-0.5 border border-[#333333] text-[10px]">
                {['EN', 'TR', 'FA'].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => updateProject((p) => ({ ...p, language: lang }))}
                    className={`rounded px-1.5 py-0.5 font-semibold ${activeProject.language === lang ? 'bg-[#255C99] text-white' : 'text-[#9E9B95]'}`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Center: 5-Step Guided Pipeline */}
            <nav className="flex items-center gap-1 rounded-lg bg-[#141414] p-1 border border-[#333333] overflow-x-auto">
              {[
                { id: 'script', num: '1', label: 'Script', icon: FileText },
                { id: 'breakdown', num: '2', label: 'Breakdown', icon: Tags },
                { id: 'visuals', num: '3', label: 'Visuals', icon: Layers },
                { id: 'schedule', num: '4', label: 'Schedule', icon: Calendar },
                { id: 'slate', num: '5', label: 'On-Set Slate', icon: Clapperboard }
              ].map((st) => {
                const Icon = st.icon;
                const active = activeStep === st.id;
                return (
                  <button
                    key={st.id}
                    onClick={() => setActiveStep(st.id)}
                    className={`relative flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                      active ? 'bg-[#262626] text-white' : 'text-[#9E9B95] hover:text-[#EAE6DF]'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${stepProgress[st.id] ? 'bg-[#CCAD8F]' : 'bg-[#333333]'}`} />
                    <span className="text-[10px] font-bold text-[#7EA3CC]">{st.num}.</span>
                    <Icon className="w-3.5 h-3.5 hidden xl:inline text-[#CCAD8F]" />
                    <span>{st.label}</span>
                    {active && <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-[#B3001B]" />}
                  </button>
                );
              })}
            </nav>

            {/* Right: Backup / Export Menu */}
            <div className="relative">
              <button
                onClick={() => setBackupMenuOpen(!backupMenuOpen)}
                className="flex items-center gap-1.5 rounded-lg bg-[#255C99] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2f6eb5]"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Backup / Export</span>
              </button>
              {backupMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-[#333333] bg-[#262626] p-1.5 shadow-2xl z-50 text-xs">
                  <button onClick={() => triggerPrintMode('screenplay')} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 hover:bg-[#333333]">
                    <Printer className="w-3.5 h-3.5 text-[#CCAD8F]" /> Print / Save Screenplay PDF
                  </button>
                  <button onClick={handleExportFountain} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 hover:bg-[#333333]">
                    <FileCode className="w-3.5 h-3.5 text-[#7EA3CC]" /> Export .fountain
                  </button>
                  <div className="my-1 border-t border-[#333333]" />
                  <button onClick={handleExportJSON} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 hover:bg-[#333333]">
                    <Download className="w-3.5 h-3.5 text-[#EAE6DF]" /> Export Backup (.json)
                  </button>
                  <label className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 hover:bg-[#333333]">
                    <Upload className="w-3.5 h-3.5 text-[#CCAD8F]" /> Import Backup (.json)
                    <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
                  </label>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ==================================================================
            STEP 1: SCRIPT EDITOR
        ================================================================== */}
        {activeStep === 'script' && (
          <div className="flex flex-1 overflow-hidden">
            {sidebarOpen && (
              <aside className="hidden md:flex w-60 flex-col border-r border-[#333333] bg-[#1A1A1A]">
                <div className="flex items-center justify-between border-b border-[#333333] px-4 py-2.5">
                  <span className="text-[11px] font-bold uppercase text-[#CCAD8F]">Scenes ({scenes.length})</span>
                  <span className="text-[11px] font-mono text-[#7EA3CC]">{formatEighths(totalEighths)} pgs</span>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                  {scenes.map((sc) => (
                    <button
                      key={sc.id}
                      onClick={() => document.getElementById(`sb-${sc.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                      className="w-full rounded-lg px-2.5 py-2 text-left hover:bg-[#262626]"
                    >
                      <div className="flex justify-between text-[10px]">
                        <span className="font-bold text-[#CCAD8F]">SC {sc.number}</span>
                        <span className="text-[#7EA3CC]">{sc.lengthLabel}</span>
                      </div>
                      <div className="truncate text-xs text-[#EAE6DF]" dir="auto">{sc.heading}</div>
                    </button>
                  ))}
                </div>
              </aside>
            )}

            <main className="flex-1 flex flex-col overflow-hidden bg-[#141414]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#333333] bg-[#262626] px-4 py-2">
                <div className="flex flex-wrap items-center gap-1">
                  <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hidden md:flex p-1.5 text-[#9E9B95] hover:text-white">
                    {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
                  </button>
                  {BLOCK_TYPES.map((bt) => (
                    <button
                      key={bt.id}
                      onClick={() => {
                        const fb = activeProject.blocks.find((b) => b.id === focusedBlockId);
                        if (fb && fb.type !== 'dual') { changeBlockType(fb.id, bt.id); focusBlock(fb.id); }
                        else insertBlockAfter(focusedBlockId, bt.id);
                      }}
                      className="rounded bg-[#1A1A1A] px-2.5 py-1 text-xs hover:bg-[#333333]"
                    >
                      {bt.short}
                    </button>
                  ))}
                  <button
                    onClick={() => insertBlockAfter(focusedBlockId, 'dual')}
                    className="flex items-center gap-1 rounded bg-[#B3001B]/25 border border-[#B3001B]/50 px-2.5 py-1 text-xs text-white hover:bg-[#B3001B]"
                  >
                    <Columns className="w-3.5 h-3.5" /> + Dual
                  </button>
                  <div className="h-4 w-px bg-[#333333] mx-1" />
                  <button
                    onClick={handleUndo}
                    disabled={undoStack.length === 0}
                    title="Undo (Ctrl+Z)"
                    className="rounded bg-[#1A1A1A] p-1.5 text-[#EAE6DF] hover:bg-[#333333] disabled:opacity-35"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleRedo}
                    disabled={redoStack.length === 0}
                    title="Redo (Ctrl+Shift+Z)"
                    className="rounded bg-[#1A1A1A] p-1.5 text-[#EAE6DF] hover:bg-[#333333] disabled:opacity-35"
                  >
                    <Redo2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setAuditModalOpen(true)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      auditReport.issues.length + auditReport.duplicates.length === 0
                        ? 'bg-[#1A1A1A] border-emerald-700/50 text-emerald-400 hover:bg-[#222]'
                        : 'bg-[#B3001B]/20 border-[#B3001B] text-[#EAE6DF] hover:bg-[#B3001B]/40'
                    }`}
                  >
                    {auditReport.issues.length + auditReport.duplicates.length === 0 ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-[#CCAD8F]" />
                    )}
                    <span>Audit ({auditReport.issues.length + auditReport.duplicates.length})</span>
                  </button>
                  <button
                    onClick={() => setPaperTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                    className="flex items-center gap-1.5 rounded-lg bg-[#1A1A1A] border border-[#333333] px-2.5 py-1 text-xs text-[#CCAD8F] hover:bg-[#333333]"
                  >
                    {paperTheme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{paperTheme === 'dark' ? 'Light Paper' : 'Dark Paper'}</span>
                  </button>
                </div>
              </div>

              {/* Scrollable Screenplay Canvas */}
              <div
                onMouseDown={handleEditorBackdropMouseDown}
                className="flex-1 overflow-y-auto px-3 sm:px-8 py-8 relative"
              >
                <div
                  dir={isRTL ? 'rtl' : 'ltr'}
                  style={{ fontFamily: scriptFontFamily }}
                  className={`mx-auto max-w-[820px] min-h-[900px] rounded-xl border px-6 sm:px-14 py-12 shadow-2xl transition-colors ${
                    paperTheme === 'dark'
                      ? 'bg-[#1E1E1E] border-[#333333] text-[#EAE6DF]'
                      : 'bg-[#F7F4EE] border-[#D8D1C4] text-[#181818]'
                  }`}
                >
                  {activeProject.blocks.map((b, idx) => {
                    const prev = activeProject.blocks[idx - 1];
                    const isFocused = focusedBlockId === b.id;
                    const sceneObj = b.type === 'scene' ? scenes.find((s) => s.id === b.id) : null;

                    // Standard screenplay vertical rhythm: tight inside dialogue groups, generous between beats
                    let spacingClass = 'mt-3.5';
                    if (idx === 0) spacingClass = 'mt-0';
                    else if (b.type === 'scene') spacingClass = 'mt-8 pt-2';
                    else if (b.type === 'action') spacingClass = prev?.type === 'scene' ? 'mt-2' : 'mt-3.5';
                    else if (b.type === 'character') spacingClass = 'mt-4';
                    else if (b.type === 'parenthetical') spacingClass = prev?.type === 'character' ? 'mt-0' : 'mt-0.5';
                    else if (b.type === 'dialogue') spacingClass = prev?.type === 'character' || prev?.type === 'parenthetical' ? 'mt-0.5' : 'mt-2';
                    else if (b.type === 'transition') spacingClass = 'mt-4';
                    else if (b.type === 'dual') spacingClass = 'mt-5';

                    // Dual Dialogue Block
                    if (b.type === 'dual') {
                      const updateDual = (side, field, val) => {
                        updateProject((p) => ({
                          ...p,
                          blocks: p.blocks.map((blk) =>
                            blk.id === b.id ? { ...blk, [side]: { ...(blk[side] || {}), [field]: val } } : blk
                          )
                        }));
                      };

                      return (
                        <div
                          key={b.id}
                          data-script-block
                          onClick={() => setFocusedBlockId(b.id)}
                          className={`group relative rounded-xl border p-4 transition ${spacingClass} ${
                            isFocused
                              ? 'border-[#255C99] ring-1 ring-[#255C99]/50 bg-[#255C99]/5'
                              : paperTheme === 'dark'
                              ? 'border-dashed border-[#CCAD8F]/30 bg-[#181818]/60 hover:border-[#CCAD8F]/60'
                              : 'border-dashed border-[#255C99]/35 bg-black/[0.03] hover:border-[#255C99]/70'
                          }`}
                        >
                          {/* Floating Dual Block Controls */}
                          <div
                            className={`absolute -top-7 right-2 z-20 flex items-center gap-1 rounded-md border border-[#333333] bg-[#262626] px-1.5 py-0.5 font-sans text-[10px] text-[#EAE6DF] shadow-lg transition ${
                              isFocused ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <span className="px-1 font-bold text-[#CCAD8F]">DUAL</span>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); splitDualBlock(b.id); }}
                              className="rounded bg-[#1A1A1A] px-1.5 py-0.5 text-[#7EA3CC] hover:bg-[#255C99] hover:text-white"
                              title="Convert Dual Dialogue into separate normal blocks"
                            >
                              Split to Normal
                            </button>
                            <button type="button" onClick={(e) => { e.stopPropagation(); moveBlock(b.id, -1); }} className="p-0.5 hover:text-white" title="Move Up">
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button type="button" onClick={(e) => { e.stopPropagation(); moveBlock(b.id, 1); }} className="p-0.5 hover:text-white" title="Move Down">
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button type="button" onClick={(e) => { e.stopPropagation(); insertBlockAfter(b.id, 'action'); }} className="p-0.5 hover:text-[#CCAD8F]" title="Insert Action Below">
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); deleteBlock(b.id); }}
                              className="flex items-center gap-0.5 rounded bg-[#B3001B] px-1.5 py-0.5 font-semibold text-white hover:bg-[#cc001f]"
                              title="Delete Dual Dialogue"
                            >
                              <Trash2 className="w-3 h-3" /> Delete
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {['left', 'right'].map((side) => (
                              <div key={side} className="space-y-0.5">
                                <input
                                  type="text"
                                  value={b[side]?.character || ''}
                                  onFocus={() => setFocusedBlockId(b.id)}
                                  onChange={(e) => updateDual(side, 'character', e.target.value)}
                                  placeholder={isRTL ? 'نام شخصیت' : 'CHARACTER'}
                                  dir={isRTL ? 'rtl' : 'ltr'}
                                  className="w-full bg-transparent text-center font-bold uppercase text-[14px] outline-none placeholder:opacity-40"
                                />
                                <input
                                  type="text"
                                  value={b[side]?.parenthetical || ''}
                                  onFocus={() => setFocusedBlockId(b.id)}
                                  onChange={(e) => updateDual(side, 'parenthetical', e.target.value)}
                                  placeholder={isRTL ? '(توضیح کوتاه)' : '(parenthetical)'}
                                  dir={isRTL ? 'rtl' : 'ltr'}
                                  className="w-full bg-transparent text-center italic text-[12px] opacity-75 outline-none placeholder:opacity-40"
                                />
                                <AutoTextarea
                                  value={b[side]?.dialogue || ''}
                                  onFocus={() => setFocusedBlockId(b.id)}
                                  onChange={(e) => updateDual(side, 'dialogue', e.target.value)}
                                  placeholder={isRTL ? 'دیالوگ...' : 'Dialogue...'}
                                  dir={isRTL ? 'rtl' : 'ltr'}
                                  className="text-[14px] leading-relaxed placeholder:opacity-40"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }

                    // Normal Screenplay Block styling
                    let inputCls = 'text-[15px] leading-relaxed';
                    let wrapCls = '';
                    let placeholder = isRTL ? 'متن کنش...' : 'Action...';

                    if (b.type === 'scene') {
                      inputCls = `text-[15px] font-bold tracking-wide leading-snug ${isRTL ? '' : 'uppercase'} ${
                        paperTheme === 'dark' ? 'text-[#CCAD8F]' : 'text-[#255C99]'
                      }`;
                      placeholder = isRTL ? 'داخلی / خارجی - مکان - زمان' : 'INT. LOCATION - DAY';
                    } else if (b.type === 'character') {
                      inputCls = `text-[15px] font-bold text-center leading-tight ${isRTL ? '' : 'uppercase'}`;
                      wrapCls = 'mx-auto max-w-[65%]';
                      placeholder = isRTL ? 'نام شخصیت' : 'CHARACTER';
                    } else if (b.type === 'parenthetical') {
                      inputCls = 'text-[13px] italic text-center opacity-80 leading-tight';
                      wrapCls = 'mx-auto max-w-[52%]';
                      placeholder = isRTL ? '(توضیح کوتاه)' : '(parenthetical)';
                    } else if (b.type === 'dialogue') {
                      inputCls = 'text-[15px] leading-relaxed';
                      wrapCls = 'mx-auto max-w-[68%]';
                      placeholder = isRTL ? 'دیالوگ...' : 'Dialogue...';
                    } else if (b.type === 'transition') {
                      inputCls = `text-[14px] font-bold leading-snug ${
                        isRTL ? 'text-left' : 'text-right uppercase'
                      } ${paperTheme === 'dark' ? 'text-[#7EA3CC]' : 'text-[#255C99]'}`;
                      placeholder = isRTL ? 'برش:' : 'CUT TO:';
                    }

                    const alts = b.type === 'dialogue' ? (b.alternates && b.alternates.length > 0 ? b.alternates : [b.text || '']) : [];
                    const activeAltIdx = b.activeAltIndex || 0;

                    return (
                      <div
                        key={b.id}
                        id={b.type === 'scene' ? `sb-${b.id}` : undefined}
                        data-script-block
                        className={`group relative rounded-lg px-2 py-0.5 transition ${spacingClass} ${
                          isFocused
                            ? paperTheme === 'dark'
                              ? 'bg-[#255C99]/10 ring-1 ring-[#255C99]/50'
                              : 'bg-[#255C99]/10 ring-1 ring-[#255C99]/40'
                            : 'hover:bg-white/[0.02]'
                        }`}
                      >
                        {/* Scene Number & 1/8ths Header */}
                        {sceneObj && (
                          <div dir="ltr" className="flex items-center justify-between font-sans text-[10px] mb-1 opacity-75 select-none">
                            <span className="font-bold tracking-wider text-[#CCAD8F]">SCENE {sceneObj.number}</span>
                            <span className="font-mono text-[#7EA3CC]">{sceneObj.lengthLabel}</span>
                          </div>
                        )}

                        {/* Floating Block Controls (Positioned above block so line spacing stays tight) */}
                        <div
                          dir="ltr"
                          className={`absolute -top-7 right-1 z-20 flex items-center gap-1 rounded-md border border-[#333333] bg-[#262626] px-1.5 py-0.5 font-sans text-[10px] text-[#EAE6DF] shadow-lg transition ${
                            isFocused ? 'opacity-100' : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
                          }`}
                        >
                          <select
                            value={b.type}
                            onChange={(e) => changeBlockType(b.id, e.target.value)}
                            className="bg-transparent text-[10px] font-semibold text-[#CCAD8F] outline-none cursor-pointer"
                          >
                            {BLOCK_TYPES.map((bt) => (
                              <option key={bt.id} value={bt.id} className="bg-[#1A1A1A] text-[#EAE6DF]">
                                {bt.short}
                              </option>
                            ))}
                          </select>

                          {b.type === 'dialogue' && (
                            <>
                              <span className="h-3 w-px bg-[#444]" />
                              {alts.length > 1 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const nextIdx = (activeAltIdx + 1) % alts.length;
                                    updateProject((p) => ({
                                      ...p,
                                      blocks: p.blocks.map((blk) =>
                                        blk.id === b.id ? { ...blk, activeAltIndex: nextIdx, text: alts[nextIdx] } : blk
                                      )
                                    }));
                                  }}
                                  className="rounded bg-[#255C99] px-1.5 py-0.5 text-white font-semibold"
                                  title="Cycle Alternate Dialogue"
                                >
                                  Alt {activeAltIdx + 1}/{alts.length}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const nextAlts = [...alts, ''];
                                  const nextIdx = nextAlts.length - 1;
                                  updateBlocksWithHistory((blocks) =>
                                    blocks.map((blk) =>
                                      blk.id === b.id
                                        ? { ...blk, alternates: nextAlts, activeAltIndex: nextIdx, text: '' }
                                        : blk
                                    )
                                  );
                                  focusBlock(b.id);
                                }}
                                className="rounded bg-[#1A1A1A] px-1.5 py-0.5 text-[#7EA3CC] hover:text-white"
                                title="Add Alternate Dialogue Version"
                              >
                                + Alt
                              </button>
                              {alts.length > 1 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCompareBlockId(compareBlockId === b.id ? null : b.id);
                                  }}
                                  className={`rounded px-1.5 py-0.5 ${
                                    compareBlockId === b.id ? 'bg-[#CCAD8F] text-[#141414] font-bold' : 'bg-[#1A1A1A] text-[#EAE6DF]'
                                  }`}
                                >
                                  Compare
                                </button>
                              )}
                            </>
                          )}

                          <span className="h-3 w-px bg-[#444]" />
                          <button type="button" onClick={(e) => { e.stopPropagation(); moveBlock(b.id, -1); }} className="p-0.5 hover:text-white" title="Move Up">
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); moveBlock(b.id, 1); }} className="p-0.5 hover:text-white" title="Move Down">
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); insertBlockAfter(b.id, getNextBlockType(b.type)); }} className="p-0.5 hover:text-[#CCAD8F]" title="Insert Line Below">
                            <Plus className="w-3 h-3" />
                          </button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); deleteBlock(b.id); }} className="p-0.5 text-[#9E9B95] hover:text-[#B3001B]" title="Delete Line">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        <div className={wrapCls}>
                          <AutoTextarea
                            inputRef={(el) => { blockRefs.current[b.id] = el; }}
                            value={b.text || ''}
                            onFocus={() => setFocusedBlockId(b.id)}
                            onMouseUp={() => handleScriptBlockMouseUp(b.id)}
                            onChange={(e) => updateBlockText(b.id, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Tab') {
                                e.preventDefault();
                                const curIdx = BLOCK_TYPES.findIndex((bt) => bt.id === b.type);
                                const nextIdx = (curIdx + (e.shiftKey ? -1 : 1) + BLOCK_TYPES.length) % BLOCK_TYPES.length;
                                changeBlockType(b.id, BLOCK_TYPES[nextIdx].id);
                              } else if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                insertBlockAfter(b.id, getNextBlockType(b.type));
                              } else if (e.key === 'Backspace' && !(b.text || '').trim() && activeProject.blocks.length > 1) {
                                e.preventDefault();
                                deleteBlock(b.id);
                              }
                            }}
                            placeholder={placeholder}
                            dir={isRTL ? 'rtl' : 'ltr'}
                            className={`${inputCls} placeholder:opacity-30`}
                          />

                          {/* Side-by-Side Alternate Dialogue Comparison Tray */}
                          {b.type === 'dialogue' && compareBlockId === b.id && alts.length > 1 && (
                            <div dir="ltr" className="mt-2 rounded-lg border border-[#333333] bg-[#1A1A1A] p-2.5 font-sans space-y-2">
                              <div className="flex items-center justify-between text-[10px] font-bold uppercase text-[#CCAD8F]">
                                <span className="flex items-center gap-1"><GitBranch className="w-3 h-3" /> Alternate Dialogue Versions</span>
                                <button onClick={() => setCompareBlockId(null)} className="text-[#9E9B95] hover:text-white"><X className="w-3 h-3" /></button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {alts.map((altText, aIdx) => (
                                  <div
                                    key={aIdx}
                                    onClick={() => {
                                      updateProject((p) => ({
                                        ...p,
                                        blocks: p.blocks.map((blk) =>
                                          blk.id === b.id ? { ...blk, activeAltIndex: aIdx, text: altText } : blk
                                        )
                                      }));
                                    }}
                                    className={`cursor-pointer rounded-md border p-2 text-xs transition ${
                                      aIdx === activeAltIdx
                                        ? 'border-[#255C99] bg-[#255C99]/20 text-white'
                                        : 'border-[#333333] bg-[#262626] text-[#EAE6DF]/80 hover:border-[#7EA3CC]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between text-[10px] mb-1">
                                      <span className="font-bold text-[#7EA3CC]">Version {aIdx + 1} {aIdx === activeAltIdx ? '(Active)' : ''}</span>
                                      {alts.length > 1 && (
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            const filtered = alts.filter((_, i) => i !== aIdx);
                                            const nextIdx = Math.min(activeAltIdx, filtered.length - 1);
                                            updateBlocksWithHistory((blocks) =>
                                              blocks.map((blk) =>
                                                blk.id === b.id
                                                  ? { ...blk, alternates: filtered, activeAltIndex: nextIdx, text: filtered[nextIdx] || '' }
                                                  : blk
                                              )
                                            );
                                          }}
                                          className="text-[#9E9B95] hover:text-[#B3001B]"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      )}
                                    </div>
                                    <div dir={isRTL ? 'rtl' : 'ltr'}>{altText || '(empty)'}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Quick Append Footer inside Paper */}
                  <div dir="ltr" className="mt-10 pt-4 border-t border-dashed border-[#333333]/60 flex items-center justify-center gap-2 font-sans text-xs">
                    <button
                      onClick={() => insertBlockAfter(activeProject.blocks[activeProject.blocks.length - 1]?.id, 'scene')}
                      className="rounded-lg bg-[#262626] border border-[#333333] px-3 py-1.5 text-[#CCAD8F] hover:bg-[#333333]"
                    >
                      + New Scene
                    </button>
                    <button
                      onClick={() => insertBlockAfter(activeProject.blocks[activeProject.blocks.length - 1]?.id, 'action')}
                      className="rounded-lg bg-[#262626] border border-[#333333] px-3 py-1.5 text-[#EAE6DF] hover:bg-[#333333]"
                    >
                      + Add Action
                    </button>
                  </div>
                </div>

                {/* Floating Highlight-to-Shot Bar in Script Editor */}
                {scriptSelection && (
                  <div
                    data-floating-bar
                    style={{
                      left: Math.min(Math.max(scriptSelection.x, 140), window.innerWidth - 160),
                      top: Math.max(scriptSelection.y - 46, 64)
                    }}
                    className="fixed z-50 -translate-x-1/2 flex items-center gap-1.5 rounded-lg border border-[#B3001B] bg-[#262626] px-2.5 py-1.5 text-xs shadow-2xl"
                  >
                    <button
                      onClick={createShotFromScriptSelection}
                      className="flex items-center gap-1 font-semibold text-white hover:text-[#CCAD8F]"
                    >
                      <PlusCircle className="w-3.5 h-3.5 text-[#B3001B]" /> + Create Shot
                    </button>
                    <button onClick={() => setScriptSelection(null)} className="text-[#9E9B95] hover:text-white">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </main>
          </div>
        )}

        {/* ==================================================================
            STEP 2: SCRIPT BREAKDOWN & COLOR-CODED TAGGING
        ================================================================== */}
        {activeStep === 'breakdown' && (
          <div className="flex flex-1 flex-col lg:flex-row overflow-hidden bg-[#141414]">
            {/* Left Scene Selector */}
            <aside className="w-full lg:w-60 max-h-40 lg:max-h-none border-b lg:border-b-0 lg:border-r border-[#333333] bg-[#1A1A1A] flex flex-col">
              <div className="border-b border-[#333333] px-4 py-2.5 text-[11px] font-bold uppercase text-[#CCAD8F]">
                Breakdown Scenes ({scenes.length})
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {scenes.map((sc) => {
                  const tagCount = activeProject.breakdownTags.filter((t) => t.sceneId === sc.id).length;
                  const isActive = sc.id === selectedBreakdownScene?.id;
                  return (
                    <button
                      key={sc.id}
                      onClick={() => { setSelectedBreakdownSceneId(sc.id); setSelectionPopover(null); }}
                      className={`w-full rounded-lg px-2.5 py-2 text-left transition ${
                        isActive ? 'bg-[#255C99] text-white' : 'hover:bg-[#262626] text-[#EAE6DF]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className={`font-bold ${isActive ? 'text-white' : 'text-[#CCAD8F]'}`}>SC {sc.number}</span>
                        <span className="rounded bg-black/25 px-1.5 py-0.5 text-[9px]">{tagCount} tags</span>
                      </div>
                      <div className="truncate text-xs mt-0.5" dir="auto">{sc.heading}</div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Center Interactive Script Breakdown Canvas */}
            <main className="flex-1 flex flex-col overflow-hidden bg-[#141414] relative">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#333333] bg-[#262626] px-4 py-2">
                <div className="text-xs font-semibold text-[#CCAD8F] truncate" dir="auto">
                  {selectedBreakdownScene ? `Scene ${selectedBreakdownScene.number}: ${selectedBreakdownScene.heading}` : 'No scene selected'}
                </div>
                <button
                  onClick={() => {
                    if (!selectedBreakdownScene) return;
                    const toAdd = [];
                    const existingKeys = new Set(
                      activeProject.breakdownTags
                        .filter((t) => t.sceneId === selectedBreakdownScene.id)
                        .map((t) => `${t.category}:${t.text.toLowerCase()}`)
                    );
                    const queueTag = (text, category, blockId) => {
                      const clean = (text || '').trim();
                      if (!clean) return;
                      const k = `${category}:${clean.toLowerCase()}`;
                      if (existingKeys.has(k)) return;
                      existingKeys.add(k);
                      toAdd.push({ id: uid(), sceneId: selectedBreakdownScene.id, blockId, text: clean, category, isHidden: false });
                    };

                    const loc = parseSlugline(selectedBreakdownScene.heading).location;
                    if (loc && loc !== 'UNSPECIFIED LOCATION') queueTag(loc, 'location', selectedBreakdownScene.id);

                    selectedBreakdownScene.blocks.forEach((blk) => {
                      if (blk.type === 'character') queueTag(blk.text, 'cast', blk.id);
                      if (blk.type === 'dual') {
                        queueTag(blk.left?.character, 'cast', blk.id);
                        queueTag(blk.right?.character, 'cast', blk.id);
                      }
                    });

                    if (toAdd.length > 0) {
                      updateProject((p) => ({ ...p, breakdownTags: [...p.breakdownTags, ...toAdd] }));
                      showToast(`Auto-detected ${toAdd.length} element(s)`);
                    } else {
                      showToast('All characters & location already tagged');
                    }
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-[#255C99] px-3 py-1 text-xs font-semibold text-white hover:bg-[#2f6eb5]"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Auto-Detect Cast & Location
                </button>
              </div>

              <div
                onMouseUp={() => {
                  if (!selectedBreakdownScene) return;
                  const sel = window.getSelection();
                  if (!sel || sel.isCollapsed) { setSelectionPopover(null); return; }
                  const text = sel.toString().trim();
                  if (!text || text.length > 80) { setSelectionPopover(null); return; }
                  try {
                    const rect = sel.getRangeAt(0).getBoundingClientRect();
                    setSelectionPopover({ text, x: rect.left + rect.width / 2, y: rect.top });
                  } catch {
                    setSelectionPopover(null);
                  }
                }}
                className="flex-1 overflow-y-auto p-5 sm:p-8"
              >
                {selectedBreakdownScene && (
                  <div
                    dir={isRTL ? 'rtl' : 'ltr'}
                    style={{ fontFamily: scriptFontFamily }}
                    className="mx-auto max-w-3xl rounded-xl border border-[#333333] bg-[#1E1E1E] p-6 sm:p-10 space-y-3 text-[15px] leading-relaxed select-text"
                  >
                    <div dir="ltr" className="text-[11px] font-sans text-[#7EA3CC] pb-2 border-b border-[#333333]">
                      Highlight any word or phrase below to assign a breakdown category. Click a highlighted tag to remove it.
                    </div>
                    {selectedBreakdownScene.blocks.map((b) => {
                      const scTags = activeProject.breakdownTags.filter((t) => t.sceneId === selectedBreakdownScene.id);
                      if (b.type === 'dual') {
                        return (
                          <div key={b.id} className="grid grid-cols-2 gap-4 rounded-lg border border-dashed border-[#333333] p-3">
                            <div>
                              <div className="text-center font-bold">{renderHighlightedText(b.left?.character, scTags)}</div>
                              <div>{renderHighlightedText(b.left?.dialogue, scTags)}</div>
                            </div>
                            <div>
                              <div className="text-center font-bold">{renderHighlightedText(b.right?.character, scTags)}</div>
                              <div>{renderHighlightedText(b.right?.dialogue, scTags)}</div>
                            </div>
                          </div>
                        );
                      }
                      const cls =
                        b.type === 'scene'
                          ? 'font-bold text-[#CCAD8F]'
                          : b.type === 'character'
                          ? 'text-center font-bold pt-2'
                          : b.type === 'parenthetical'
                          ? 'text-center italic text-xs opacity-75'
                          : b.type === 'dialogue'
                          ? 'mx-auto max-w-[70%]'
                          : '';
                      return (
                        <div key={b.id} className={cls}>
                          {renderHighlightedText(b.text, scTags)}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Tagging Popover */}
                {selectionPopover && selectedBreakdownScene && (
                  <div
                    style={{
                      left: Math.min(Math.max(selectionPopover.x, 160), window.innerWidth - 180),
                      top: Math.max(selectionPopover.y - 12, 72)
                    }}
                    className="fixed z-50 -translate-x-1/2 -translate-y-full w-72 rounded-xl border border-[#CCAD8F]/40 bg-[#262626] p-3 shadow-2xl space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#CCAD8F] truncate" dir="auto">Tag “{selectionPopover.text}”</span>
                      <button onClick={() => setSelectionPopover(null)} className="text-[#9E9B95] hover:text-white"><X className="w-3.5 h-3.5" /></button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {allCategories.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => addBreakdownTag(selectedBreakdownScene.id, selectionPopover.text, cat.id)}
                          className="rounded-md px-2 py-1 text-[10px] font-semibold text-white transition hover:scale-105"
                          style={{ backgroundColor: cat.color }}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </main>

            {/* Right Breakdown Summary & Catalog */}
            <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-[#333333] bg-[#1A1A1A] flex flex-col">
              <div className="grid grid-cols-2 gap-1 p-2 border-b border-[#333333]">
                <button
                  onClick={() => setBreakdownRightTab('scene')}
                  className={`rounded-md py-1.5 text-xs font-medium ${breakdownRightTab === 'scene' ? 'bg-[#255C99] text-white' : 'text-[#9E9B95]'}`}
                >
                  Scene Elements
                </button>
                <button
                  onClick={() => setBreakdownRightTab('catalog')}
                  className={`rounded-md py-1.5 text-xs font-medium ${breakdownRightTab === 'catalog' ? 'bg-[#255C99] text-white' : 'text-[#9E9B95]'}`}
                >
                  Full Catalog
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-4">
                {breakdownRightTab === 'scene' ? (
                  <>
                    {/* Grouped Scene Tags */}
                    {allCategories.map((cat) => {
                      const items = activeProject.breakdownTags.filter(
                        (t) => t.sceneId === selectedBreakdownScene?.id && t.category === cat.id
                      );
                      if (items.length === 0) return null;
                      return (
                        <div key={cat.id} className="space-y-1.5">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider" style={{ color: cat.color }}>
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cat.color }} />
                            {cat.label} ({items.length})
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {items.map((it) => (
                              <span
                                key={it.id}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs"
                                style={{ backgroundColor: cat.bg, border: `1px solid ${cat.color}` }}
                                dir="auto"
                              >
                                {it.text}
                                {it.isHidden && <span className="text-[9px] opacity-70">(hidden)</span>}
                                <button
                                  onClick={() => updateProject((p) => ({ ...p, breakdownTags: p.breakdownTags.filter((x) => x.id !== it.id) }))}
                                  className="hover:text-white opacity-70 hover:opacity-100"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}

                    {/* Add Hidden Element */}
                    <div className="rounded-xl border border-[#333333] bg-[#262626] p-3 space-y-2 text-xs">
                      <div className="text-[10px] font-bold uppercase text-[#CCAD8F]">+ Add Hidden Element</div>
                      <input
                        value={hiddenText}
                        onChange={(e) => setHiddenText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && hiddenText.trim() && selectedBreakdownScene) {
                            addBreakdownTag(selectedBreakdownScene.id, hiddenText, hiddenCat, null, true);
                            setHiddenText('');
                          }
                        }}
                        placeholder="e.g. Non-speaking actor, rain machine..."
                        dir="auto"
                        className="w-full rounded bg-[#141414] border border-[#333333] px-2.5 py-1.5 text-xs outline-none"
                      />
                      <div className="flex gap-1.5">
                        <select
                          value={hiddenCat}
                          onChange={(e) => setHiddenCat(e.target.value)}
                          className="flex-1 rounded bg-[#141414] border border-[#333333] px-2 py-1 text-xs"
                        >
                          {allCategories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                        </select>
                        <button
                          onClick={() => {
                            if (!hiddenText.trim() || !selectedBreakdownScene) return;
                            addBreakdownTag(selectedBreakdownScene.id, hiddenText, hiddenCat, null, true);
                            setHiddenText('');
                          }}
                          className="rounded bg-[#255C99] px-3 py-1 text-xs font-semibold text-white"
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Add Custom Category */}
                    <div className="rounded-xl border border-[#333333] bg-[#262626] p-3 space-y-2 text-xs">
                      <div className="text-[10px] font-bold uppercase text-[#7EA3CC]">+ Custom Breakdown Category</div>
                      <div className="flex gap-1.5">
                        <input
                          value={newCatName}
                          onChange={(e) => setNewCatName(e.target.value)}
                          placeholder="e.g. Music / Stunts"
                          className="flex-1 rounded bg-[#141414] border border-[#333333] px-2.5 py-1 text-xs outline-none"
                        />
                        <button
                          onClick={() => {
                            if (!newCatName.trim()) return;
                            const customCat = {
                              id: `custom_${uid()}`,
                              label: newCatName.trim(),
                              color: '#CCAD8F',
                              bg: 'rgba(204, 173, 143, 0.25)'
                            };
                            updateProject((p) => ({ ...p, customCategories: [...(p.customCategories || []), customCat] }));
                            setNewCatName('');
                            showToast(`Added category "${customCat.label}"`);
                          }}
                          className="rounded bg-[#1A1A1A] border border-[#333333] px-2.5 py-1 text-xs text-[#CCAD8F] hover:bg-[#333333]"
                        >
                          Create
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  /* Full Project Catalog */
                  <div className="space-y-4">
                    {allCategories.map((cat) => {
                      const catTags = activeProject.breakdownTags.filter((t) => t.category === cat.id);
                      if (catTags.length === 0) return null;
                      const grouped = new Map();
                      catTags.forEach((t) => {
                        const key = t.text.toLowerCase();
                        const scNum = scenes.find((s) => s.id === t.sceneId)?.number;
                        if (!grouped.has(key)) grouped.set(key, { label: t.text, scNums: new Set() });
                        if (scNum) grouped.get(key).scNums.add(scNum);
                      });
                      return (
                        <div key={cat.id} className="space-y-1.5">
                          <div className="text-[10px] font-bold uppercase" style={{ color: cat.color }}>{cat.label}</div>
                          {Array.from(grouped.values()).map((entry, idx) => (
                            <div key={idx} className="flex items-center justify-between rounded bg-[#262626] px-2.5 py-1.5 text-xs">
                              <span dir="auto">{entry.label}</span>
                              <span className="text-[10px] font-mono text-[#7EA3CC]">
                                SC {Array.from(entry.scNums).sort((a, b) => a - b).join(', ')}
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                    {activeProject.breakdownTags.length === 0 && (
                      <div className="text-center text-xs text-[#9E9B95] py-8">No elements tagged yet.</div>
                    )}
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* ==================================================================
            STEP 3: VISUALS (SHOT LIST + MOODBOARD + FLOOR PLAN + ANIMATIC)
        ================================================================== */}
        {activeStep === 'visuals' && (
          <div className="flex-1 flex flex-col overflow-hidden bg-[#141414]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#333333] bg-[#1A1A1A] px-4 py-2">
              <div className="flex items-center gap-1 rounded-lg bg-[#141414] p-1 border border-[#333333]">
                {[
                  { id: 'shots', label: 'Shot List & Moodboard', icon: Layers },
                  { id: 'floorplan', label: 'Floor Plan', icon: Compass },
                  { id: 'animatic', label: 'Animatic', icon: Play }
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setVisualsSubTab(tab.id)}
                      className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                        visualsSubTab === tab.id ? 'bg-[#255C99] text-white' : 'text-[#9E9B95] hover:text-[#EAE6DF]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                {visualsSubTab === 'shots' && (
                  <button
                    onClick={() => setShowVisualScript(!showVisualScript)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      showVisualScript
                        ? 'bg-[#255C99]/30 border-[#255C99] text-white'
                        : 'bg-[#262626] border-[#333333] text-[#9E9B95] hover:text-white'
                    }`}
                    title="Toggle Scene Script Panel for Highlight-to-Shot"
                  >
                    {showVisualScript ? <PanelLeftClose className="w-3.5 h-3.5" /> : <PanelLeftOpen className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">Script Panel</span>
                  </button>
                )}
                <select
                  value={selectedVisualScene?.id || ''}
                  onChange={(e) => {
                    setSelectedVisualSceneId(e.target.value);
                    setVisualSelection(null);
                  }}
                  className="rounded-lg bg-[#262626] border border-[#333333] px-2.5 py-1 text-xs text-[#CCAD8F] font-semibold"
                >
                  {scenes.map((sc) => (
                    <option key={sc.id} value={sc.id}>Scene {sc.number}: {sc.heading.slice(0, 34)}</option>
                  ))}
                </select>
                {visualsSubTab === 'shots' && (
                  <>
                    <button onClick={() => triggerPrintMode('visualdeck')} className="rounded-lg bg-[#262626] border border-[#333333] px-2.5 py-1 text-xs text-[#7EA3CC] hover:text-white">
                      Print Visual Deck
                    </button>
                    <button
                      onClick={() => {
                        const newId = handleAddShot(selectedVisualScene?.id);
                        focusShotCard(newId);
                      }}
                      className="flex items-center gap-1 rounded-lg bg-[#B3001B] px-3 py-1 text-xs font-semibold text-white hover:bg-[#cc001f]"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Shot
                    </button>
                  </>
                )}
              </div>
            </div>

            {visualsSubTab === 'shots' && (
              <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#141414]">
                {/* LEFT PANEL: INTERACTIVE SCENE SCRIPT FOR HIGHLIGHT-TO-SHOT */}
                {showVisualScript && selectedVisualScene && (
                  <aside className="w-full lg:w-[40%] xl:w-[37%] max-h-[38vh] lg:max-h-none flex flex-col border-b lg:border-b-0 lg:border-r border-[#333333] bg-[#1A1A1A]">
                    <div className="shrink-0 border-b border-[#333333] bg-[#262626] px-4 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#CCAD8F]">
                          Scene {selectedVisualScene.number} Script
                        </span>
                        <span className="text-[10px] text-[#7EA3CC]">
                          Highlight text → Add Shot / Angles
                        </span>
                      </div>
                    </div>

                    {/* Selection Action Banner */}
                    {visualSelection && (
                      <div className="shrink-0 border-b border-[#B3001B]/40 bg-[#262626] px-4 py-2.5 space-y-2 shadow-lg">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-[11px] italic text-[#EAE6DF] line-clamp-2 flex-1" dir="auto">
                            “{visualSelection.text}”
                          </div>
                          <button
                            onClick={() => {
                              setVisualSelection(null);
                              window.getSelection()?.removeAllRanges();
                            }}
                            className="text-[#9E9B95] hover:text-white p-0.5"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          onClick={createShotFromVisualSelection}
                          className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-[#B3001B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#cc001f] shadow"
                        >
                          <PlusCircle className="w-3.5 h-3.5" /> Add Shot for Selected Text
                        </button>
                      </div>
                    )}

                    {/* Formatted Scene Text (Select any part of a sentence, paragraph, or multi-line span) */}
                    <div
                      onMouseUp={handleVisualScriptMouseUp}
                      onTouchEnd={handleVisualScriptMouseUp}
                      dir={isRTL ? 'rtl' : 'ltr'}
                      style={{ fontFamily: scriptFontFamily }}
                      className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-2.5 text-[14px] leading-relaxed select-text"
                    >
                      {selectedVisualScene.blocks.map((b, bIdx) => {
                        const prev = selectedVisualScene.blocks[bIdx - 1];
                        // Check if any multi-block quote covers this block
                        const spanningShots = allVisualSceneShots.filter(
                          (s) =>
                            s.linkedQuote &&
                            b.text &&
                            b.text.trim().length > 8 &&
                            s.linkedQuote.toLowerCase().includes(b.text.trim().toLowerCase()) &&
                            !b.text.toLowerCase().includes(s.linkedQuote.trim().toLowerCase())
                        );

                        if (b.type === 'dual') {
                          return (
                            <div key={b.id} className="grid grid-cols-2 gap-3 my-3 p-2.5 rounded-lg border border-dashed border-[#CCAD8F]/30 bg-[#141414]/60">
                              <div>
                                <div className="text-center font-bold text-xs">{renderVisualLinkedText(b.left?.character, allVisualSceneShots)}</div>
                                {b.left?.parenthetical && <div className="text-center italic text-[11px] opacity-75">{b.left.parenthetical}</div>}
                                <div className="text-[13px]">{renderVisualLinkedText(b.left?.dialogue, allVisualSceneShots)}</div>
                              </div>
                              <div>
                                <div className="text-center font-bold text-xs">{renderVisualLinkedText(b.right?.character, allVisualSceneShots)}</div>
                                {b.right?.parenthetical && <div className="text-center italic text-[11px] opacity-75">{b.right.parenthetical}</div>}
                                <div className="text-[13px]">{renderVisualLinkedText(b.right?.dialogue, allVisualSceneShots)}</div>
                              </div>
                            </div>
                          );
                        }

                        let blockCls = 'text-[#EAE6DF]/90';
                        if (b.type === 'scene') blockCls = 'font-bold text-[#CCAD8F] pb-1 border-b border-[#333333]';
                        else if (b.type === 'character') blockCls = 'text-center font-bold text-white pt-2 pb-0';
                        else if (b.type === 'parenthetical') blockCls = 'text-center italic text-xs opacity-75 -mt-2';
                        else if (b.type === 'dialogue') blockCls = `mx-auto max-w-[82%] ${prev?.type === 'character' || prev?.type === 'parenthetical' ? '-mt-2' : ''}`;
                        else if (b.type === 'transition') blockCls = `font-bold text-xs text-[#7EA3CC] pt-2 ${isRTL ? 'text-left' : 'text-right uppercase'}`;

                        return (
                          <div
                            key={b.id}
                            className={`${blockCls} ${
                              spanningShots.length > 0 ? 'rounded bg-[#255C99]/15 px-2 py-1 border-s-2 border-[#7EA3CC]' : ''
                            }`}
                          >
                            {renderVisualLinkedText(b.text, allVisualSceneShots)}
                            {spanningShots.length > 0 && (
                              <span className="inline-flex items-center gap-1 mx-1.5 font-sans">
                                {spanningShots.map((s) => (
                                  <button
                                    key={s.id}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      focusShotCard(s.id);
                                    }}
                                    className="rounded bg-[#255C99] px-1.5 py-0.2 text-[9px] font-bold text-white hover:bg-[#B3001B]"
                                  >
                                    {s.shotNumber}
                                  </button>
                                ))}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </aside>
                )}

                {/* RIGHT PANEL: SHOT LIST, STORYBOARD & PER-SHOT MOODBOARD */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#141414]">
                  <div className="max-w-5xl mx-auto space-y-4">
                    {/* Filters Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {['all', 'master', 'Setup A', 'Setup B', 'Setup C'].map((f) => (
                          <button
                            key={f}
                            onClick={() => setShotFilter(f)}
                            className={`rounded-full px-3 py-1 text-[11px] font-medium border ${
                              shotFilter === f ? 'bg-[#255C99] border-[#255C99] text-white' : 'bg-[#262626] border-[#333333] text-[#9E9B95]'
                            }`}
                          >
                            {f === 'all' ? 'All Shots' : f === 'master' ? 'Master Shots' : f}
                          </button>
                        ))}
                      </div>
                      <label className="flex items-center gap-1.5 text-[#9E9B95] cursor-pointer">
                        <input type="checkbox" checked={groupBySetup} onChange={(e) => setGroupBySetup(e.target.checked)} className="accent-[#255C99]" />
                        Group by Camera Setup
                      </label>
                    </div>

                    {visualSceneShots.length === 0 && (
                      <div className="rounded-xl border border-dashed border-[#333333] bg-[#1A1A1A] p-8 text-center space-y-2">
                        <div className="text-sm font-semibold text-[#CCAD8F]">No shots for Scene {selectedVisualScene?.number} yet</div>
                        <p className="text-xs text-[#9E9B95] max-w-md mx-auto">
                          Highlight any part of a sentence or paragraph in the script panel to attach a shot directly to that beat, or click <strong>+ Add Shot</strong> above.
                        </p>
                      </div>
                    )}

                    {/* Shot Cards (Flat or Grouped by Setup) */}
                    {groupedVisualShots.map(({ group, shots: groupShots }) => (
                      <div key={group || 'all'} className="space-y-4">
                        {group && (
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7EA3CC] pt-1">
                            <Camera className="w-3.5 h-3.5" /> {group} ({groupShots.length})
                          </div>
                        )}
                        {groupShots.map((shot) => {
                          const isCustomLens = !!customLensShotIds[shot.id] || (Boolean(shot.lens) && !LENSES.includes(shot.lens));
                          const isHighlighted = highlightedShotId === shot.id;

                          return (
                            <div
                              key={shot.id}
                              id={`shot-card-${shot.id}`}
                              className={`rounded-xl border overflow-hidden transition duration-300 ${
                                isHighlighted
                                  ? 'border-[#CCAD8F] ring-2 ring-[#CCAD8F]/50 bg-[#262626]'
                                  : shot.done
                                  ? 'border-[#255C99]/50 bg-[#1E1E1E] opacity-85'
                                  : 'border-[#333333] bg-[#262626]'
                              }`}
                            >
                              <div className="flex flex-col xl:flex-row">
                                {/* Storyboard 16:9 Frame */}
                                <div className="xl:w-60 shrink-0 bg-[#1A1A1A] p-3 border-b xl:border-b-0 xl:border-r border-[#333333] flex flex-col gap-2">
                                  <div className="relative aspect-video rounded-lg overflow-hidden border border-[#333333] bg-[#141414] flex items-center justify-center group">
                                    {shot.storyboard ? (
                                      <>
                                        <img src={shot.storyboard} alt={shot.shotNumber} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition">
                                          <button onClick={() => setSketchModalShot(shot)} className="rounded bg-[#255C99] p-1.5 text-white"><Pencil className="w-3.5 h-3.5" /></button>
                                          <button onClick={() => updateShot(shot.id, 'storyboard', null)} className="rounded bg-[#B3001B] p-1.5 text-white"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                      </>
                                    ) : (
                                      <div className="flex gap-1.5">
                                        <label className="cursor-pointer rounded bg-[#262626] border border-[#333333] px-2 py-1 text-[10px] hover:bg-[#333333]">
                                          Upload
                                          <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) updateShot(shot.id, 'storyboard', await compressImageFile(f)); }} className="hidden" />
                                        </label>
                                        <button onClick={() => setSketchModalShot(shot)} className="rounded bg-[#255C99] px-2 py-1 text-[10px] text-white">Sketch</button>
                                      </div>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-center text-[#9E9B95] uppercase tracking-wider">Storyboard Frame</div>
                                </div>

                                {/* Shot Specs & Per-Shot Multi-Image Moodboard */}
                                <div className="flex-1 p-4 space-y-3">
                                  {/* Top Row */}
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <button
                                        onClick={() => updateShot(shot.id, 'done', !shot.done)}
                                        className={`h-5 w-5 rounded border flex items-center justify-center ${shot.done ? 'bg-[#255C99] border-[#255C99] text-white' : 'border-[#CCAD8F]/50'}`}
                                      >
                                        {shot.done && <Check className="w-3.5 h-3.5" />}
                                      </button>
                                      <input value={shot.shotNumber} onChange={(e) => updateShot(shot.id, 'shotNumber', e.target.value)} className="w-14 rounded bg-[#141414] border border-[#333333] px-2 py-0.5 text-xs font-bold text-[#CCAD8F]" />
                                      <button
                                        onClick={() => updateShot(shot.id, 'isMaster', !shot.isMaster)}
                                        className={`rounded px-2 py-0.5 text-[10px] font-bold border ${shot.isMaster ? 'bg-[#CCAD8F] border-[#CCAD8F] text-[#141414]' : 'bg-[#141414] border-[#333333] text-[#9E9B95]'}`}
                                      >
                                        MASTER
                                      </button>
                                      <select value={shot.setupGroup || 'Setup A'} onChange={(e) => updateShot(shot.id, 'setupGroup', e.target.value)} className="rounded bg-[#141414] border border-[#333333] px-2 py-0.5 text-[11px] text-[#7EA3CC]">
                                        {SETUP_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                                      </select>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        onClick={() => {
                                          const newId = handleAddShot(shot.sceneId, {
                                            linkedQuote: shot.linkedQuote || '',
                                            isMaster: false,
                                            setupGroup: shot.setupGroup || 'Setup A',
                                            lens: shot.lens || '35mm'
                                          });
                                          focusShotCard(newId);
                                        }}
                                        className="flex items-center gap-1 rounded bg-[#1A1A1A] border border-[#333333] px-2 py-0.5 text-[10px] font-medium text-[#7EA3CC] hover:border-[#7EA3CC] hover:text-white"
                                        title="Add another camera angle for this exact same script beat"
                                      >
                                        <Copy className="w-3 h-3" /> + Angle
                                      </button>
                                      <button onClick={() => updateProject((p) => ({ ...p, shots: p.shots.filter((x) => x.id !== shot.id) }))} className="text-[#9E9B95] hover:text-[#B3001B] p-1">
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Specs Row (with Custom Lens support) */}
                                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
                                    <select value={shot.size} onChange={(e) => updateShot(shot.id, 'size', e.target.value)} className="rounded bg-[#141414] border border-[#333333] px-2 py-1">{SHOT_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
                                    <select value={shot.angle} onChange={(e) => updateShot(shot.id, 'angle', e.target.value)} className="rounded bg-[#141414] border border-[#333333] px-2 py-1">{CAMERA_ANGLES.map((a) => <option key={a} value={a}>{a}</option>)}</select>
                                    <select value={shot.movement} onChange={(e) => updateShot(shot.id, 'movement', e.target.value)} className="rounded bg-[#141414] border border-[#333333] px-2 py-1">{CAMERA_MOVEMENTS.map((m) => <option key={m} value={m}>{m}</option>)}</select>

                                    {/* Lens Selector + Custom Focal Length Input */}
                                    {isCustomLens ? (
                                      <div className="flex items-center rounded bg-[#141414] border border-[#7EA3CC]/60 overflow-hidden">
                                        <input
                                          type="text"
                                          value={shot.lens}
                                          onChange={(e) => updateShot(shot.id, 'lens', e.target.value)}
                                          placeholder="e.g. 28mm"
                                          className="w-full min-w-0 bg-transparent px-2 py-1 text-xs text-[#7EA3CC] outline-none"
                                        />
                                        <button
                                          onClick={() => {
                                            setCustomLensShotIds((prev) => ({ ...prev, [shot.id]: false }));
                                            if (!LENSES.includes(shot.lens)) updateShot(shot.id, 'lens', '35mm');
                                          }}
                                          title="Switch back to preset lenses"
                                          className="px-1.5 py-1 text-[#9E9B95] hover:text-white border-l border-[#333333]"
                                        >
                                          <ChevronDown className="w-3 h-3" />
                                        </button>
                                      </div>
                                    ) : (
                                      <select
                                        value={shot.lens}
                                        onChange={(e) => {
                                          if (e.target.value === '__custom__') {
                                            setCustomLensShotIds((prev) => ({ ...prev, [shot.id]: true }));
                                            updateShot(shot.id, 'lens', '');
                                          } else {
                                            updateShot(shot.id, 'lens', e.target.value);
                                          }
                                        }}
                                        className="rounded bg-[#141414] border border-[#333333] px-2 py-1 text-[#7EA3CC]"
                                      >
                                        {LENSES.map((l) => <option key={l} value={l}>{l}</option>)}
                                        <option value="__custom__">Custom...</option>
                                      </select>
                                    )}

                                    <select value={shot.audio} onChange={(e) => updateShot(shot.id, 'audio', e.target.value)} className="rounded bg-[#141414] border border-[#333333] px-2 py-1">{['SYNC', 'MOS'].map((au) => <option key={au} value={au}>{au}</option>)}</select>
                                    <div className="flex items-center rounded bg-[#141414] border border-[#333333] px-2">
                                      <input type="number" min="1" value={shot.durationSec || 4} onChange={(e) => updateShot(shot.id, 'durationSec', Number(e.target.value))} className="w-full bg-transparent text-xs outline-none" />
                                      <span className="text-[10px] text-[#9E9B95]">s</span>
                                    </div>
                                  </div>

                                  {shot.linkedQuote && (
                                    <div className="flex items-start justify-between gap-2 rounded bg-[#141414] border-l-2 border-[#7EA3CC] px-2.5 py-1.5 text-[11px] italic text-[#7EA3CC]">
                                      <span dir="auto" className="flex-1">“{shot.linkedQuote}”</span>
                                      <button
                                        onClick={() => updateShot(shot.id, 'linkedQuote', '')}
                                        title="Unlink script excerpt"
                                        className="text-[#9E9B95] hover:text-white shrink-0"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  )}

                                  <input
                                    value={shot.notes}
                                    onChange={(e) => updateShot(shot.id, 'notes', e.target.value)}
                                    placeholder="Shot description, framing & director notes..."
                                    dir="auto"
                                    className="w-full rounded bg-[#141414] border border-[#333333] px-3 py-1.5 text-xs outline-none focus:border-[#255C99]"
                                  />

                                  {/* PER-SHOT MULTI-IMAGE MOOD & INSPIRATION STRIP */}
                                  <div className="rounded-lg border border-[#333333] bg-[#1A1A1A] p-2.5">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#CCAD8F]">
                                        Mood & Inspiration Refs ({(shot.moodRefs || []).length})
                                      </span>
                                      <div className="flex items-center gap-2">
                                        <label className="cursor-pointer flex items-center gap-1 rounded bg-[#255C99] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-[#2f6eb5]">
                                          <Plus className="w-3 h-3" /> Add Mood Refs
                                          <input type="file" accept="image/*" multiple onChange={(e) => handleAddMoodFiles(shot.id, e.target.files)} className="hidden" />
                                        </label>
                                        <button
                                          onClick={() => setMoodLightboxShotId(shot.id)}
                                          className="flex items-center gap-1 rounded bg-[#262626] border border-[#333333] px-2 py-0.5 text-[10px] text-[#EAE6DF] hover:border-[#CCAD8F]"
                                        >
                                          <Eye className="w-3 h-3" /> Inspect Board
                                        </button>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                                      {(shot.moodRefs || []).map((ref) => (
                                        <div
                                          key={ref.id}
                                          onClick={() => setMoodLightboxShotId(shot.id)}
                                          className="relative h-14 w-24 shrink-0 rounded-md overflow-hidden border border-[#333333] cursor-pointer hover:border-[#CCAD8F] group"
                                        >
                                          <img src={ref.src} alt={ref.caption} className="w-full h-full object-cover" />
                                          <span className="absolute bottom-0 inset-x-0 bg-black/75 px-1 py-0.5 text-[8px] truncate text-[#EAE6DF]">
                                            {ref.tag || ref.caption}
                                          </span>
                                        </div>
                                      ))}
                                      {(shot.moodRefs || []).length === 0 && (
                                        <span className="text-[11px] text-[#9E9B95] italic">Upload lighting, color, or framing inspiration photos for this shot.</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {visualsSubTab === 'floorplan' && (
              <FloorPlanWorkspace
                scene={selectedVisualScene}
                characters={characters}
                floorPlan={activeProject.floorPlans?.[selectedVisualScene?.id]}
                onUpdateFloorPlan={(nextPlan) =>
                  updateProject((p) => ({
                    ...p,
                    floorPlans: { ...(p.floorPlans || {}), [selectedVisualScene.id]: nextPlan }
                  }))
                }
              />
            )}

            {visualsSubTab === 'animatic' && (
              <AnimaticPlayer
                scene={selectedVisualScene}
                shots={activeProject.shots.filter((s) => s.sceneId === selectedVisualScene?.id)}
              />
            )}
          </div>
        )}

        {/* ==================================================================
            STEP 4: SMART SCHEDULING WORKSPACE
        ================================================================== */}
        {activeStep === 'schedule' && (
          <ScheduleWorkspace
            project={activeProject}
            scenes={scenes}
            onUpdateProject={updateProject}
            onOpenPrint={triggerPrintMode}
            showToast={showToast}
          />
        )}

        {/* ==================================================================
            STEP 5: ON-SET DIGITAL CLAPPERBOARD & TAKE LOGGER
        ================================================================== */}
        {activeStep === 'slate' && (
          <OnSetSlateWorkspace
            project={activeProject}
            scenes={scenes}
            onUpdateProject={updateProject}
            showToast={showToast}
          />
        )}
      </div>

      {/* ====================================================================
          MODALS (SKETCH, MOOD LIGHTBOX, SCRIPT AUDIT, TOAST)
      ==================================================================== */}
      {sketchModalShot && (
        <QuickSketchModal
          initialImage={sketchModalShot.storyboard}
          shotNumber={sketchModalShot.shotNumber}
          onClose={() => setSketchModalShot(null)}
          onSave={(dataUrl) => {
            updateShot(sketchModalShot.id, 'storyboard', dataUrl);
            setSketchModalShot(null);
            showToast(`Saved storyboard sketch to Shot ${sketchModalShot.shotNumber}`);
          }}
        />
      )}

      {activeMoodShot && (
        <ShotMoodLightbox
          shot={activeMoodShot}
          onAddMoodFiles={handleAddMoodFiles}
          onAddMoodUrl={handleAddMoodUrl}
          onUpdateMoodRef={handleUpdateMoodRef}
          onDeleteMoodRef={handleDeleteMoodRef}
          onClose={() => setMoodLightboxShotId(null)}
        />
      )}

      {auditModalOpen && (
        <div onClick={() => setAuditModalOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm no-print">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-xl border border-[#333333] bg-[#262626] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#333333] bg-[#1A1A1A] px-5 py-3">
              <span className="text-sm font-bold text-[#CCAD8F]">Script Health Audit</span>
              <button onClick={() => setAuditModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-3 max-h-[65vh] overflow-y-auto text-xs">
              {auditReport.issues.length === 0 && auditReport.duplicates.length === 0 ? (
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" /> Your screenplay formatting is clean and ready for breakdown!
                </div>
              ) : (
                <>
                  {auditReport.issues.map((iss, idx) => (
                    <div key={idx} className="rounded-lg bg-[#1A1A1A] border border-[#B3001B]/40 p-2.5 text-[#EAE6DF]">
                      {iss.msg}
                    </div>
                  ))}
                  {auditReport.duplicates.map(([a, b], idx) => (
                    <div key={idx} className="flex items-center justify-between rounded-lg bg-[#1A1A1A] border border-[#CCAD8F]/40 p-2.5">
                      <span>Potential duplicate character: <strong>{a}</strong> / <strong>{b}</strong></span>
                      <button
                        onClick={() => {
                          updateProject((p) => ({
                            ...p,
                            blocks: p.blocks.map((bl) => (bl.type === 'character' && bl.text === b ? { ...bl, text: a } : bl))
                          }));
                          showToast(`Merged "${b}" into "${a}"`);
                        }}
                        className="rounded bg-[#255C99] px-2 py-1 text-[10px] font-bold text-white"
                      >
                        Merge → {a}
                      </button>
                    </div>
                  ))}
                </>
              )}
              <div className="rounded-lg bg-[#1A1A1A] p-3 text-[11px] text-[#9E9B95]">
                Reminder: Don't forget to tag non-speaking characters in Module 2 (Breakdown) using <strong>+ Add Hidden Element</strong>.
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-[#CCAD8F]/40 bg-[#262626] px-4 py-2 text-xs font-medium text-white shadow-2xl no-print">
          {toastMsg}
        </div>
      )}

      {/* ====================================================================
          DEDICATED PRINT / PDF RENDERER
      ==================================================================== */}
      <div className="print-only">
        {printMode === 'screenplay' && (
          <div dir={isRTL ? 'rtl' : 'ltr'} style={{ fontFamily: scriptFontFamily, fontSize: '12pt', color: '#000' }}>
            <h1 className="text-xl font-bold text-center mb-6 uppercase">{activeProject.title}</h1>
            {activeProject.blocks.map((b, idx) => {
              const prev = activeProject.blocks[idx - 1];
              let pCls = 'mt-3';
              if (b.type === 'scene') pCls = idx === 0 ? 'mt-2 mb-1 font-bold uppercase' : 'mt-6 mb-1 font-bold uppercase';
              else if (b.type === 'character') pCls = 'mt-4 mb-0 text-center font-bold uppercase';
              else if (b.type === 'parenthetical') pCls = 'mt-0 mb-0 mx-auto max-w-[48%] text-center italic text-sm';
              else if (b.type === 'dialogue') pCls = `${prev?.type === 'character' || prev?.type === 'parenthetical' ? 'mt-0.5' : 'mt-2'} mx-auto max-w-[62%]`;
              else if (b.type === 'transition') pCls = `mt-4 font-bold ${isRTL ? 'text-left' : 'text-right uppercase'}`;
              else pCls = prev?.type === 'scene' ? 'mt-1.5' : 'mt-3';

              return (
                <div key={b.id} className={pCls}>
                  {b.type === 'dual' ? `${b.left?.character}: ${b.left?.dialogue}  |  ${b.right?.character}: ${b.right?.dialogue}` : b.text}
                </div>
              );
            })}
          </div>
        )}

        {printMode === 'callsheet' && (
          <div style={{ fontFamily: "'Inter', sans-serif", color: '#000' }} className="space-y-4 text-xs">
            <div className="border-b-2 border-black pb-2 flex justify-between">
              <div>
                <h1 className="text-lg font-bold">{activeProject.title} — CALL SHEET (DAY {printDayNum})</h1>
                <div>Director: {activeProject.director} | DP: {activeProject.dp}</div>
              </div>
              <div className="text-right font-bold">CREW CALL: {activeProject.schedule?.callSheets?.[printDayNum]?.crewCall || '08:00'}</div>
            </div>
            <div><strong>Location:</strong> {activeProject.schedule?.callSheets?.[printDayNum]?.locationAddress}</div>
            <div><strong>Nearest Hospital:</strong> {activeProject.schedule?.callSheets?.[printDayNum]?.hospital}</div>
            <div><strong>Notes:</strong> {activeProject.schedule?.callSheets?.[printDayNum]?.notes}</div>
          </div>
        )}

        {printMode === 'sides' && (
          <div dir={isRTL ? 'rtl' : 'ltr'} style={{ fontFamily: scriptFontFamily, fontSize: '11pt', color: '#000' }}>
            <h2 className="text-base font-bold border-b border-black pb-1 mb-4">DAILY SIDES — DAY {printDayNum} ({activeProject.title})</h2>
            {scenes.map((sc) => (
              <div key={sc.id} className="mb-6">
                {sc.blocks.map((b) => (
                  <div key={b.id} className={b.type === 'scene' ? 'font-bold pt-2' : b.type === 'character' ? 'text-center font-bold pt-2' : b.type === 'dialogue' ? 'mx-auto max-w-[60%]' : ''}>
                    {b.type === 'dual' ? `${b.left?.character}: ${b.left?.dialogue} / ${b.right?.character}: ${b.right?.dialogue}` : b.text}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {printMode === 'visualdeck' && (
          <div style={{ fontFamily: "'Inter', sans-serif", color: '#000' }} className="space-y-4">
            <h1 className="text-lg font-bold">{activeProject.title} — Visual Deck (Scene {selectedVisualScene?.number})</h1>
            {visualSceneShots.map((sh) => (
              <div key={sh.id} className="border border-gray-400 p-3 rounded space-y-2">
                <div className="font-bold text-xs">Shot {sh.shotNumber} — {sh.size} | {sh.lens} | {sh.movement} | {sh.audio}</div>
                <div className="flex gap-2 flex-wrap">
                  {sh.storyboard && <img src={sh.storyboard} alt="SB" className="w-40 aspect-video object-cover border" />}
                  {(sh.moodRefs || []).map((r) => <img key={r.id} src={r.src} alt="Ref" className="w-32 aspect-video object-cover border" />)}
                </div>
                <div className="text-xs" dir="auto">{sh.notes}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}