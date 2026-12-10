'use client';

import { useEffect, useRef, useState } from 'react';

function applyBionic(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode(node) { return node.parentElement.closest('code, pre, script, style') || !node.textContent.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const fragment = document.createDocumentFragment();
    node.textContent.split(/(\p{L}[\p{L}\p{N}'’-]*)/gu).forEach((part) => {
      if (!/^\p{L}/u.test(part)) { fragment.append(part); return; }
      const focus = document.createElement('strong');
      focus.className = 'bionic-word';
      focus.textContent = part.slice(0, Math.ceil(part.length / 2));
      fragment.append(focus, part.slice(Math.ceil(part.length / 2)));
    });
    node.replaceWith(fragment);
  });
}

export default function BionicReading() {
  const original = useRef(null);
  const [enabled, setEnabled] = useState(true);
  const restore = () => { const root = document.querySelector('[data-read-aloud]'); if (root && original.current) root.replaceChildren(...original.current.cloneNode(true).childNodes); };
  useEffect(() => { const root = document.querySelector('[data-read-aloud]'); if (!root) return undefined; original.current = root.cloneNode(true); const saved = localStorage.getItem('bionic-reading') !== 'off'; if (saved) applyBionic(root); const frame = saved ? null : requestAnimationFrame(() => setEnabled(false)); return () => { if (frame) cancelAnimationFrame(frame); restore(); }; }, []);
  function toggle() { const root = document.querySelector('[data-read-aloud]'); if (!root) return; const next = !enabled; if (next) applyBionic(root); else restore(); localStorage.setItem('bionic-reading', next ? 'on' : 'off'); setEnabled(next); }
  return <button type="button" onClick={toggle} className={`reader-bionic ${enabled ? 'is-on' : ''}`} aria-pressed={enabled}>◐ Bionic reading</button>;
}

