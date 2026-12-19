import React from 'react';
import {Composition} from 'remotion';
import {Pitch} from './Pitch';
import {FPS, TOTAL} from './kit/data';

export const Root: React.FC = () => (
  <>
    <Composition id="Pitch" component={Pitch} durationInFrames={Math.ceil(TOTAL * FPS)} fps={FPS} width={1920} height={1080} defaultProps={{audio: true}} />
  </>
);
