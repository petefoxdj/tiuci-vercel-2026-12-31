export type ShowroomSceneConfig = {
  id: string;
  name: string;
  camera: {
    position: [number, number, number];
    target: [number, number, number];
  };
  lighting: {
    ambientIntensity: number;
    sunIntensity: number;
    sunPosition: [number, number, number];
  };
  mobile: {
    dpr: number;
    reducedGeometry: boolean;
  };
};

export const mainShowroomScene: ShowroomSceneConfig = {
  id: "main-showroom",
  name: "Main showroom",
  camera: {
    position: [7.5, 4.1, 10],
    target: [0, 1.4, 0],
  },
  lighting: {
    ambientIntensity: 1.1,
    sunIntensity: 2.4,
    sunPosition: [6, 8, 7],
  },
  mobile: {
    dpr: 1,
    reducedGeometry: true,
  },
};
