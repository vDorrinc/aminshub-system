// A whole Short = the story's scenes in a row + one audio file (music and SFX, made by tools/audio.py).
import React from 'react';
import { AbsoluteFill, Sequence, Audio, Img, staticFile, useVideoConfig, useCurrentFrame, spring } from 'remotion';
import { BRAND } from './theme.js';
import { Scene } from './Scene.jsx';
import { sceneStarts } from './track.js';

const OVERLAP = .4;   // each scene keeps playing under the next one for its transition in

export function Short(story) {
  const { fps } = useVideoConfig(), frame = useCurrentFrame();
  // Brand logo: on by default, top-left (same place and size as the owner's other Shorts). "brand": false turns it off.
  const logo = story.brand === false ? null : (story.brand?.logo || 'brand/logo.png');
  const pop = spring({ frame, fps, config: { damping: 11, stiffness: 120 } });
  const starts = sceneStarts(story.scenes);
  return (
    <AbsoluteFill style={{ background: '#111' }}>
      {story.scenes.map((sc, i) => (
        <Sequence key={sc.id || i} from={Math.round(starts[i] * fps)} durationInFrames={Math.round((sc.dur + (i < story.scenes.length - 1 ? OVERLAP : 0)) * fps)} name={sc.id || `scene ${i + 1}`}>
          <Scene scene={sc} cast={story.cast} />
        </Sequence>))}
      {story.audio && <Audio src={staticFile(story.audio)} />}
      {logo && <div style={{ position: 'absolute', left: 54, top: 64, width: 150, height: 150, borderRadius: '50%', border: `6px solid ${BRAND.white}`, background: BRAND.white, overflow: 'hidden', boxShadow: '0 8px 30px rgba(0,0,0,.4)', transform: `scale(${pop}) rotate(${(1 - pop) * -90}deg)` }}>
        <Img src={staticFile(logo)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>}
    </AbsoluteFill>);
}
