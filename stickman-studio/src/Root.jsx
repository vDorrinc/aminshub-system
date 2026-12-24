import React from 'react';
import { Composition } from 'remotion';
import { Short } from './studio/Short.jsx';
import { W, H, FPS } from './studio/theme.js';
import { totalDur } from './studio/track.js';
import sample from '../stories/snooze.json';

// One composition for every video. The story (props) decides length and content.
export const Root = () => (
  <Composition id="Short" component={Short} width={W} height={H} fps={FPS} durationInFrames={300} defaultProps={sample}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.round(totalDur(props.scenes) * FPS) })} />
);
