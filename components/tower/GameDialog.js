"use client";

import { useState } from "react";
import Dialog from "./Dialog";

export default function GameDialog({ onClose }) {
  // The game is played with a keyboard, so a touch-only phone gets the gameplay video first.
  const [play, setPlay] = useState(() => window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches);

  return (
    <Dialog title="Tower of Knowledge" onClose={onClose}>
      {play ? (
        <iframe
          src="/game/index.html"
          title="Tower of Knowledge, playable demo"
          allow="autoplay; fullscreen"
          onLoad={(e) => e.currentTarget.contentWindow?.focus()}
        />
      ) : (
        <div className="player-note">
          <video src="/tower/arcade.mp4" autoPlay muted loop playsInline aria-label="Gameplay of Tower of Knowledge" />
          <p>The game needs a keyboard. Open this page on a computer to play it.</p>
          <button type="button" className="btn btn-line" onClick={() => setPlay(true)}>
            I have a keyboard
          </button>
        </div>
      )}
    </Dialog>
  );
}
