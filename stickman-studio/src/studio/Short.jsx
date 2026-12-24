// A whole Short = the story's scenes in a row + one audio file (music and SFX, made by tools/audio.py).
import React from 'react';
import { AbsoluteFill, Sequence, Audio, Img, staticFile, useVideoConfig } from 'remotion';
import { Scene } from './Scene.jsx';
import { sceneStarts } from './track.js';

const OVERLAP = .4;   // each scene keeps playing under the next one for its transition in

export function Short(story) {
  const { fps } = useVideoConfig();
  const starts = sceneStarts(story.scenes);
  return (
    <AbsoluteFill style={{ background: '#111' }}>
      {story.scenes.map((sc, i) => (
        <Sequence key={sc.id || i} from={Math.round(starts[i] * fps)} durationInFrames={Math.round((sc.dur + (i < story.scenes.length - 1 ? OVERLAP : 0)) * fps)} name={sc.id || `scene ${i + 1}`}>
          <Scene scene={sc} cast={story.cast} />
        </Sequence>))}
      {story.audio && <Audio src={staticFile(story.audio)} />}
      {story.brand?.logo && <Img src={staticFile(story.brand.logo)} style={{ position: 'absolute', left: 52, top: 90, width: 120, height: 120, borderRadius: 60 }} />}
    </AbsoluteFill>);
}
