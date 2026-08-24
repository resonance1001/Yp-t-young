import React from "react";
import { Composition } from "remotion";
import { ReciteVideo } from "./ReciteVideo";
import { FPS, buildTimeline } from "./data";

export const RemotionRoot: React.FC = () => {
  const { totalFrames } = buildTimeline();
  return (
    <Composition
      id="ReciteVideo"
      component={ReciteVideo}
      durationInFrames={totalFrames}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};
