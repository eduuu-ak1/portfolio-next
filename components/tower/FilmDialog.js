"use client";

import { useState } from "react";
import Dialog from "./Dialog";

const FILMS = [
  { src: "/tower/edu-motion-1.mp4", name: "The eye" },
  { src: "/tower/edu-motion-2.mp4", name: "The square" },
];

export default function FilmDialog({ onClose }) {
  const [film, setFilm] = useState(0);

  return (
    <Dialog
      title="Animation"
      onClose={onClose}
      actions={FILMS.map((f, i) => (
        <button key={f.src} type="button" className="btn btn-line" aria-pressed={film === i} onClick={() => setFilm(i)}>
          {f.name}
        </button>
      ))}
    >
      <video key={film} src={FILMS[film].src} controls autoPlay playsInline aria-label={`${FILMS[film].name}, motion piece by Edu Nitre`} />
    </Dialog>
  );
}
