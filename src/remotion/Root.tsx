import React from "react";
import { Composition, registerRoot } from "remotion";
import { ShortVideo, type ShortVideoProps } from "./ShortVideo";
import "../app/globals.css";

export const RemotionRoot: React.FC = () => {
  const defaultProps: ShortVideoProps = {
    script: {
      title: "Demo",
      scenes: [
        {
          sceneId: 1,
          text: "Welcome to VidMax",
          imagePrompt: "demo",
        },
      ],
    },
    images: [{ sceneId: 1, url: "https://picsum.photos/1080/1920" }],
    voiceUrl: "",
    captions: [{ word: "Welcome", start: 0, end: 1 }],
    captionStyle: "highlight",
  };

  return (
    <>
      <Composition
        id="ShortVideo"
        component={ShortVideo}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultProps}
      />
    </>
  );
};

registerRoot(RemotionRoot);
