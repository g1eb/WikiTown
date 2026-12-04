import { useEffect, useRef, useState } from 'react';

// The address of the town, or of one place in it, such as https://wikitown.info/#museum.
const linkTo = (tile) => `${window.location.origin}${window.location.pathname}${tile ? '#' + tile.id : ''}`;

// Phones and tablets have a share sheet worth using; elsewhere copying is quicker.
const canShare = () => typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches;

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, or a page not served over HTTPS.
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(field);
    field.select();
    let done = false;
    try { done = document.execCommand('copy'); } catch { done = false; }
    field.remove();
    return done;
  }
}

// Copies a link, or opens the share sheet on a phone. With a tile it is the
// link to that place; without one it is the link to the town itself.
export default function ShareButton({ tile }) {
  const name = tile ? tile.label : 'WikiTown';
  const [note, setNote] = useState('');
  const timer = useRef(null);
  const sharing = canShare();
  // Also the tooltip, which tells the header's button apart from a place's.
  const label = sharing ? `Share the link to ${name}` : `Copy the link to ${name}`;

  useEffect(() => () => clearTimeout(timer.current), []);

  const say = (text) => {
    setNote(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNote(''), 2200);
  };

  const onClick = async () => {
    const url = linkTo(tile);
    if (sharing) {
      try {
        await navigator.share({ title: tile ? `${tile.label} · WikiTown` : 'WikiTown', url });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return; // the visitor closed the sheet
      }
    }
    say((await copy(url)) ? 'Link copied' : 'Could not copy the link');
  };

  return (
    <span className="share">
      <button className="btn-share" onClick={onClick} aria-label={label} title={label}>
        {note === 'Link copied' ? <CheckIcon /> : <LinkIcon />}
      </button>
      {/* Read out by screen readers when it changes. */}
      <span className={note ? 'share-note on' : 'share-note'} role="status">{note}</span>
    </span>
  );
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.3 11.7a3.6 3.6 0 0 0 5.1 0l2.7-2.7a3.6 3.6 0 0 0-5.1-5.1l-1 1" />
      <path d="M11.7 8.3a3.6 3.6 0 0 0-5.1 0L3.9 11a3.6 3.6 0 0 0 5.1 5.1l1-1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 10.5l3.6 3.6 7.4-8" />
    </svg>
  );
}
