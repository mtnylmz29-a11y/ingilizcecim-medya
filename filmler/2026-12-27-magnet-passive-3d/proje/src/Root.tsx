import React from "react";
import { Composition } from "remotion";
import { BridgeShort as HalicShort, BRIDGE_FRAMES as HALIC_FRAMES } from "./videos/halic/Bridge";
export const RemotionRoot: React.FC = () => (
  <Composition id="HalicShort" component={HalicShort} durationInFrames={HALIC_FRAMES} fps={30} width={1080} height={1920} />
);
