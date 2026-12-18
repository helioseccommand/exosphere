import { EXO_WORD_D } from "../core/emblemGeometry";

export function ExoWordmark({ tagline = "Heliosphere Security" }: { tagline?: string }) {
  return (
    <span className="exo-wordmark">
      <svg className="exo-wordmark-word" viewBox="202 48 418 62" width="140" height="21" aria-hidden focusable="false">
        <path d={EXO_WORD_D} />
      </svg>
      <span className="exo-wordmark-tag">{tagline}</span>
    </span>
  );
}
