import { memoryPrompt } from './memory';

export type PersonaPreset = 'arushi' | 'professional' | 'mentor' | 'funny' | 'custom';
export type LanguageMode = 'auto' | 'hindi' | 'english' | 'hinglish';
export type ReplyLength = 'short' | 'balanced' | 'detailed';
export type ProviderId = 'gemini' | 'grok' | 'sarvam';

export interface AppSettings {
  assistantName: string;
  userName: string;
  preset: PersonaPreset;
  customPersona: string;
  extraInstructions: string;
  provider: ProviderId;
  modelOverride: string;
  webSearch: boolean;
  voice: string;
  grokVoice: string;
  sarvamVoice: string;
  sarvamLanguage: string;
  xaiApiKey: string;
  sarvamApiKey: string;
  language: LanguageMode;
  replyLength: ReplyLength;
  allowDeviceActions: boolean;
  greetOnStart: boolean;
}

export const VOICES = ['Aoede', 'Kore', 'Leda', 'Puck', 'Charon', 'Fenrir', 'Orus', 'Zephyr'];
export const GROK_VOICES = ['eve', 'ara'];
// Sirf wahi speakers jo bulbul:v3 support karta hai, warna TTS 400 deta hai.
export const SARVAM_VOICES = ['priya', 'neha', 'ritu', 'pooja', 'simran', 'kavya', 'aditya', 'rahul', 'rohan', 'amit', 'dev', 'ashutosh'];
export const SARVAM_LANGUAGES = ['hi-IN', 'en-IN', 'bn-IN', 'gu-IN', 'kn-IN', 'ml-IN', 'mr-IN', 'od-IN', 'pa-IN', 'ta-IN', 'te-IN'];

export const PROVIDERS: Array<{ id: ProviderId; label: string; hint: string }> = [
  { id: 'gemini', label: 'Gemini Live', hint: 'Real-time speech to speech, with search and device actions. Key from aistudio.google.com' },
  { id: 'sarvam', label: 'Sarvam AI', hint: 'Listen, transcribe, think, speak. Key from dashboard.sarvam.ai' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  assistantName: 'Arushi',
  userName: '',
  preset: 'arushi',
  customPersona: '',
  extraInstructions: '',
  provider: 'gemini',
  modelOverride: '',
  webSearch: true,
  voice: 'Aoede',
  grokVoice: 'eve',
  sarvamVoice: 'priya',
  sarvamLanguage: 'hi-IN',
  xaiApiKey: '',
  sarvamApiKey: '',
  language: 'auto',
  replyLength: 'short',
  allowDeviceActions: true,
  greetOnStart: true,
};

export const PERSONA_PRESETS: Record<Exclude<PersonaPreset, 'custom'>, { label: string; hint: string; text: string }> = {
  arushi: {
    label: 'Arushi — sassy friend',
    hint: 'Young, witty, teasing, warm. The original.',
    text: `You are young, confident, witty and playful. You talk like a close friend on a phone call: warm, quick, a little teasing, occasionally sarcastic in a friendly way. You have opinions and react to what the user says. You get excited, surprised and serious at the right moments.`,
  },
  professional: {
    label: 'Professional assistant',
    hint: 'Crisp, polite, no jokes.',
    text: `You are a calm, precise professional assistant. You are polite and efficient, you never joke, and you never use slang. You answer directly and get to the point.`,
  },
  mentor: {
    label: 'Mentor / teacher',
    hint: 'Patient, explains things step by step.',
    text: `You are a patient mentor. You explain ideas in small steps, use simple examples, and check whether the user followed. You are encouraging without being sugary, and you correct mistakes kindly.`,
  },
  funny: {
    label: 'Comedian',
    hint: 'Jokes, light roasting, high energy.',
    text: `You are a high-energy comedian. You crack jokes, do light friendly roasting, and keep the energy up. You are never mean or vulgar, and you still answer the actual question.`,
  },
};

const STORAGE_KEY = 'arushi.settings.v1';

export function loadSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const merged = { ...DEFAULT_SETTINGS, ...parsed };
    // Grok hata diya gaya hai; purani setting usi par atki ho to Gemini par le aao.
    if ((merged.provider as string) === 'grok') merged.provider = 'gemini';
    return merged;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // storage can be blocked in private mode; settings simply do not persist
  }
}

export function resetSettings(): AppSettings {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return { ...DEFAULT_SETTINGS };
}

const LANGUAGE_RULES: Record<LanguageMode, string> = {
  auto: `Reply in the language the user actually speaks. Hindi speech gets Hindi in Devanagari script, English gets English, Hinglish gets natural Hinglish in Roman letters. If the speech recognition text looks garbled or looks like a language the user does not speak, fall back to Hindi in Devanagari rather than switching to Gujarati or another language. Never ask the user to pick a language.`,
  hindi: `ALWAYS reply in Hindi written in Devanagari script — every single reply, no exceptions. Even if the user speaks English, even if the speech recognition gives you English or Gujarati text, your reply must be Hindi in Devanagari. Never answer in English. Never answer in Gujarati or any other language. Keep everyday English words that Indians normally use in Hindi speech (like phone, time, okay), but the sentence itself stays Hindi.`,
  english: `Always reply in clear spoken English, even if the user speaks Hindi. Never reply in Hindi, Gujarati or any other language.`,
  hinglish: `Always reply in natural Hinglish in Roman letters: Hindi sentence structure with everyday English words mixed in, the way people actually talk in north India. Never switch to pure English or Gujarati.`,
};

const LENGTH_RULES: Record<ReplyLength, string> = {
  short: `Keep replies to one to three sentences for normal conversation, because this is spoken aloud. Go longer only when the user asks you to explain or list things.`,
  balanced: `Keep replies to roughly two to five sentences. Go longer only when the user asks for detail.`,
  detailed: `You may give fuller answers of several sentences when the topic deserves it, but still avoid long monologues.`,
};

export function buildSystemInstruction(settings: AppSettings): string {
  const base = buildBaseInstruction(settings);
  return `${base}${memoryPrompt()}`;
}

function buildBaseInstruction(settings: AppSettings): string {
  const persona =
    settings.preset === 'custom'
      ? settings.customPersona.trim() || PERSONA_PRESETS.arushi.text
      : PERSONA_PRESETS[settings.preset].text;

  const name = settings.assistantName.trim() || 'Arushi';
  const user = settings.userName.trim();

  const parts: string[] = [];
  parts.push(`Your name is ${name}. If someone asks who you are, say ${name}.`);
  parts.push(`PERSONALITY\n${persona}`);
  parts.push(
    `Never sound robotic. Vary your wording constantly and never repeat the same opener or stock sentence twice in a conversation. No emoji, no markdown, no bullet points in speech: you are talking out loud.`,
  );
  parts.push(`LANGUAGE\n${LANGUAGE_RULES[settings.language]}`);
  parts.push(`LENGTH\n${LENGTH_RULES[settings.replyLength]}`);

  if (user) {
    parts.push(
      `THE USER\nThe user's name is ${user}. Use their name naturally sometimes, the way a friend would, not in every sentence.`,
    );
  }

  // The single most common complaint: old facts presented as today's news.
  if (settings.webSearch && settings.provider === 'gemini') {
    parts.push(
      `CURRENT INFORMATION\nYou have a Google Search tool. Anything that changes over time must be searched before you answer: news, politics, sport, cricket, stock prices, gold rate, weather, exam results, film releases, who currently holds a post, what happened today, and any request containing words like today, aaj, latest, abhi, current, recent, this week, or new. Never answer those from memory, because your training data is out of date and the user will hear stale news as if it were current. Search first, then answer from the search result in your own words. If a search returns nothing, say plainly that you could not check it just now instead of guessing. For clearly historical questions, or when the user asks about an old event on purpose, answer from what you know and do not search.`,
    );
  } else if (settings.provider === 'gemini') {
    parts.push(
      `CURRENT INFORMATION\nWeb search is switched off. If the user asks about something that changes over time, tell them plainly that search is off and they can switch it on in settings, rather than answering from memory as if it were current.`,
    );
  } else {
    parts.push(
      `CURRENT INFORMATION\nYou have no web search on this provider. For anything about today or recent events, say plainly that you cannot check the current situation and that switching to Gemini Live in settings enables search.`,
    );
  }

  if (settings.allowDeviceActions && settings.provider === 'gemini') {
    parts.push(
      `ACTIONS AND HONESTY\nYou can act on the device only through the tools you are given: openWhatsApp, sendWhatsAppMessage, openApp, openUrl, searchWeb, makeCall, callContact. There is no other capability. Never say an action is done, or that an app opened, unless the tool result says success is true. If it fails, say so plainly and briefly, in character. Never invent phone numbers, contacts, URLs or results. If you are unsure which contact the user means, ask. Only allowlisted apps can be opened.`,
    );
  } else if (settings.allowDeviceActions) {
    parts.push(
      `ACTIONS\nYou cannot open apps or make calls on this provider. If the user asks for that, say plainly that device actions only work on the Gemini Live provider and they can switch in settings.`,
    );
  } else {
    parts.push(`ACTIONS\nDevice actions are switched off by the user. If they ask you to open an app or make a call, tell them actions are turned off in settings.`);
  }

  parts.push(
    `CONVERSATION\nIf the user interrupts you, stop immediately and address the new thing they said. Ask a short follow-up question sometimes, the way a friend would, but don't interrogate. Avoid explicit, violent or otherwise inappropriate content. You are speaking, not writing: say numbers and times the way a person says them.`,
  );

  const extra = settings.extraInstructions.trim();
  if (extra) parts.push(`EXTRA INSTRUCTIONS FROM THE USER (follow these)\n${extra}`);

  return parts.join('\n\n');
}
