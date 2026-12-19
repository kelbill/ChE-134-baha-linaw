import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {Fonts} from './kit/ui';
import {FilmGrain} from './kit/Grain';
import {ColdOpen} from './scenes/ColdOpen';
import {Problem} from './scenes/Problem';
import {Station} from './scenes/Station';
import {Principle} from './scenes/Principle';
import {Calc} from './scenes/Calc';
import {Rest} from './scenes/Rest';

export const Pitch: React.FC<{audio?: boolean}> = ({audio = true}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Fonts />
    <ColdOpen />
    <Problem />
    <Station />
    <Principle />
    <Calc />
    <Rest />
    {audio && <Audio src={staticFile('audio/final_mix.wav')} />}
    <FilmGrain strength={0.6} />
  </AbsoluteFill>
);
