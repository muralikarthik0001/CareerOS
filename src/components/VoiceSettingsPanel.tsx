import React from 'react';
import { AlertCircle, Volume2, VolumeX } from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';
import { getVoicesForLanguage, LANGUAGE_LABELS } from '../services/speech';
import { VoiceLanguage } from '../types';

export const VoiceSettingsPanel: React.FC = () => {
  const {
    state,
    speechSupported,
    voiceSettings,
    updateVoiceSettings,
    availableVoices,
    languageAvailability,
    activeVoiceInfo,
  } = useCareerOS();

  const gender = state.profile?.companion || 'girl';
  const companionName = state.profile?.companionName || (gender === 'girl' ? 'Aiko' : 'Ren');
  const voicesForLang = getVoicesForLanguage(availableVoices, voiceSettings.language);
  const voicePool = voicesForLang.length > 0 ? voicesForLang : availableVoices;
  const currentLangUnavailable = !languageAvailability[voiceSettings.language];

  if (!speechSupported) {
    return (
      <div className="bg-[#F3E5DE]/60 border border-[#C78368]/40 rounded-2xl p-4 text-xs text-[#7A3E26]">
        Browser SpeechSynthesis is unavailable in this browser. Text mentor responses still work normally.
      </div>
    );
  }

  return (
    <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-base font-semibold text-[#252824]">
            {companionName}’s Voice & Language Settings
          </h3>
          <p className="text-xs text-[#5C615A]">
            Active voice: <span className="font-medium text-[#252824]">{activeVoiceInfo.voice?.name || 'Browser default'}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-[#252824] cursor-pointer">
            <input
              type="checkbox"
              checked={voiceSettings.autoSpeak}
              onChange={(e) => updateVoiceSettings({ autoSpeak: e.target.checked })}
              className="accent-[#153D36]"
            />
            Auto-speak replies
          </label>

          <button
            type="button"
            onClick={() => updateVoiceSettings({ muted: !voiceSettings.muted })}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border cursor-pointer ${
              voiceSettings.muted
                ? 'bg-[#F3E5DE] border-[#C78368]/50 text-[#7A3E26]'
                : 'bg-[#DCE3D7]/60 border-[#153D36]/30 text-[#153D36]'
            }`}
            aria-label={voiceSettings.muted ? 'Unmute AI voice' : 'Mute AI voice'}
          >
            {voiceSettings.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            {voiceSettings.muted ? 'Muted' : 'Voice On'}
          </button>
        </div>
      </div>

      {/* Unavailable language warning with alternative */}
      {currentLangUnavailable && (
        <div className="bg-[#F3E5DE]/65 border border-[#C78368]/40 rounded-xl px-3.5 py-2.5 text-xs text-[#7A3E26] flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            No native <strong>{LANGUAGE_LABELS[voiceSettings.language].label}</strong> voice was
            detected in this browser. Using an available fallback voice.
          </span>
          {languageAvailability.en && voiceSettings.language !== 'en' && (
            <button
              type="button"
              onClick={() => updateVoiceSettings({ language: 'en' })}
              className="px-2.5 py-1 rounded-lg bg-[#F8F6EF] border border-[#C78368]/40 font-medium cursor-pointer"
            >
              Switch to English
            </button>
          )}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div>
          <label className="block font-medium text-[#5C615A] mb-1">Response & Voice Language</label>
          <select
            value={voiceSettings.language}
            onChange={(e) => updateVoiceSettings({ language: e.target.value as VoiceLanguage })}
            className="w-full px-3 py-2 rounded-xl border border-[#D9CFC0] bg-white/80 text-xs"
            aria-label="Select voice language"
          >
            {(['en', 'te', 'hi'] as VoiceLanguage[]).map((lang) => (
              <option key={lang} value={lang}>
                {LANGUAGE_LABELS[lang].label} ({LANGUAGE_LABELS[lang].native})
                {languageAvailability[lang] ? '' : ' — No browser voice'}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-medium text-[#5C615A] mb-1">
            {companionName}’s Voice ({gender === 'girl' ? 'Female' : 'Male'})
          </label>
          <select
            value={voiceSettings.preferredVoiceURIByGender[gender] || ''}
            onChange={(e) =>
              updateVoiceSettings({
                preferredVoiceURIByGender: {
                  ...voiceSettings.preferredVoiceURIByGender,
                  [gender]: e.target.value || null,
                },
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-[#D9CFC0] bg-white/80 text-xs"
            aria-label="Select character voice"
          >
            <option value="">Auto (Best {gender === 'girl' ? 'Female' : 'Male'} Voice)</option>
            {voicePool.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-medium text-[#5C615A] mb-1">
            Speech Speed ({voiceSettings.rate.toFixed(2)}x)
          </label>
          <input
            type="range"
            min="0.75"
            max="1.5"
            step="0.05"
            value={voiceSettings.rate}
            onChange={(e) => updateVoiceSettings({ rate: parseFloat(e.target.value) })}
            className="w-full accent-[#153D36] mt-1.5"
            aria-label="Speech speed"
          />
        </div>

        <div>
          <label className="block font-medium text-[#5C615A] mb-1">
            Volume ({Math.round(voiceSettings.volume * 100)}%)
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={voiceSettings.volume}
            onChange={(e) => updateVoiceSettings({ volume: parseFloat(e.target.value) })}
            className="w-full accent-[#153D36] mt-1.5"
            aria-label="Voice volume"
          />
        </div>
      </div>
    </div>
  );
};

