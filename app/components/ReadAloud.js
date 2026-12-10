'use client';

import { useEffect, useRef, useState } from 'react';

function preferredVoice(voices) { return voices.find((voice) => /Google UK English Female|Microsoft.*(Jenny|Aria|Sonia)|Samantha/i.test(voice.name)) || voices.find((voice) => voice.lang.startsWith('en')); }

export default function ReadAloud() {
  const session = useRef(0);
  const [reading, setReading] = useState(false);
  const [voices, setVoices] = useState([]);
  const [voiceURI, setVoiceURI] = useState('');
  useEffect(() => { if (!('speechSynthesis' in window)) return undefined; const load = () => { const available = speechSynthesis.getVoices().filter((voice) => voice.lang.startsWith('en')); setVoices(available); setVoiceURI((current) => current || preferredVoice(available)?.voiceURI || ''); }; load(); speechSynthesis.addEventListener('voiceschanged', load); return () => { session.current += 1; speechSynthesis.cancel(); speechSynthesis.removeEventListener('voiceschanged', load); }; }, []);
  function stop() { session.current += 1; window.speechSynthesis.cancel(); document.querySelectorAll('.is-reading-aloud').forEach((node) => node.classList.remove('is-reading-aloud')); setReading(false); }
  function start() {
    const blocks = [...document.querySelectorAll('[data-read-aloud] p, [data-read-aloud] h2, [data-read-aloud] h3, [data-read-aloud] blockquote, [data-read-aloud] li')].filter((block) => block.textContent.trim() && !(block.matches('p') && block.parentElement.closest('blockquote, li')));
    if (!blocks.length || !('speechSynthesis' in window)) return;
    const id = session.current + 1; session.current = id;
    const speak = (index) => { if (session.current !== id || index === blocks.length) { if (session.current === id) stop(); return; } document.querySelectorAll('.is-reading-aloud').forEach((node) => node.classList.remove('is-reading-aloud')); const block = blocks[index]; block.classList.add('is-reading-aloud'); block.scrollIntoView({ behavior: 'smooth', block: 'center' }); const utterance = new SpeechSynthesisUtterance(block.textContent.trim()); utterance.voice = voices.find((voice) => voice.voiceURI === voiceURI) || preferredVoice(voices) || null; utterance.rate = 1; utterance.onend = () => speak(index + 1); speechSynthesis.speak(utterance); };
    setReading(true); speak(0);
  }
  return <div className="reader-audio"><button type="button" onClick={reading ? stop : start} className="reader-listen" aria-pressed={reading}>{reading ? '■ Stop' : '▶ Listen'}</button><select value={voiceURI} onChange={(event) => setVoiceURI(event.target.value)} className="reader-voice" aria-label="Reading voice">{voices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>)}</select></div>;
}

