import { useState } from 'react';
import { addMemory, clearMemory, loadMemory, removeMemory, type MemoryNote } from '../core/memory';
import type { ArushiSnapshot } from '../core/types';
import { DiagnosticsPanel } from './DiagnosticsPanel';
import { SettingsPanel } from './SettingsPanel';
import { getAvatarUrl, setAvatarUrl } from '../core/uiPrefs';

interface SettingsScreenProps {
  snapshot: ArushiSnapshot;
  onSpeakerTest: () => void;
  onClearTranscript: () => void;
}

export function SettingsScreen({ snapshot, onSpeakerTest, onClearTranscript }: SettingsScreenProps) {
  const [avatar, setAvatar] = useState<string>(() => getAvatarUrl());
  const [savedAvatar, setSavedAvatar] = useState(false);
  const [notes, setNotes] = useState<MemoryNote[]>(() => loadMemory());
  const [noteDraft, setNoteDraft] = useState('');

  return (
    <div className="flex min-h-full flex-col px-4 pb-6 pt-3">
      <header>
        <h1 className="text-lg font-bold tracking-tight">Settings</h1>
        <p className="text-[11px] text-white/55">everything is stored on this device only</p>
      </header>

      <div className="card mt-4 p-4">
        <p className="label">Home avatar</p>
        <input
          className="field"
          placeholder="https://… image URL for the home screen portrait"
          value={avatar}
          onChange={(event) => {
            setAvatar(event.target.value);
            setSavedAvatar(false);
          }}
        />
        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setAvatarUrl(avatar);
              setSavedAvatar(true);
            }}
            className="btn-primary rounded-xl px-4 py-2 text-xs font-bold transition active:scale-95"
          >
            Save avatar
          </button>
          {savedAvatar ? <span className="text-[11px] font-semibold text-emerald-300">saved</span> : null}
        </div>
      </div>


      <div className="card mt-4 p-4">
        <p className="label">Memory</p>
        <p className="text-[12px] text-[#166534]">
          Jo baatein yaad rakhni hain, yahan likh do — har baar yaad rahengi.
        </p>
        <textarea
          className="field mt-2 h-20 resize-none"
          placeholder="jaise: mera naam Subhash hai, mujhe chai pasand hai, ghar par Mummy hain"
          value={noteDraft}
          onChange={(event) => setNoteDraft(event.target.value)}
        />
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setNotes(addMemory(noteDraft));
              setNoteDraft('');
            }}
            className="btn-primary rounded-xl px-4 py-2 text-xs font-bold"
          >
            Yaad rakho
          </button>
          {notes.length > 0 ? (
            <button
              type="button"
              onClick={() => setNotes(clearMemory())}
              className="rounded-xl border border-[#9a3412]/40 bg-[#ffedd5] px-3 py-2 text-xs font-bold text-[#9a3412]"
            >
              Sab bhool jao
            </button>
          ) : null}
        </div>

        {notes.length > 0 ? (
          <ul className="mt-3 space-y-1.5">
            {notes.map((note) => (
              <li
                key={note.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-[#9a3412]/25 bg-[#fffbf5] px-3 py-2"
              >
                <span className="text-[13px] font-semibold text-[#14532d]">{note.text}</span>
                <button
                  type="button"
                  onClick={() => setNotes(removeMemory(note.id))}
                  className="shrink-0 text-[11px] font-bold text-[#9a3412]"
                >
                  hatao
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <SettingsPanel />

      <p className="mt-4 text-center text-[12px] font-bold text-[#15803d]">
        Version {typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev'}
      </p>

      <div className="mt-4">
        <DiagnosticsPanel snapshot={snapshot} onSpeakerTest={onSpeakerTest} onClearTranscript={onClearTranscript} />
      </div>
    </div>
  );
}
