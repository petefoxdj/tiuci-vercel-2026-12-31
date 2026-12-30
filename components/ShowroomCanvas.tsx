"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useState } from "react";
import { mainShowroomScene } from "../lib/showroom";

function Arch({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[-2.4, 2.4, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.18, 4.8, 0.18]} />
        <meshStandardMaterial color="#d9cbb8" roughness={0.82} />
      </mesh>
      <mesh position={[2.4, 2.4, 0]}>
        <boxGeometry args={[0.18, 4.8, 0.18]} />
        <meshStandardMaterial color="#d9cbb8" roughness={0.82} />
      </mesh>
      <mesh position={[0, 4.65, 0]}>
        <boxGeometry args={[4.98, 0.18, 0.18]} />
        <meshStandardMaterial color="#d7c6ae" roughness={0.82} />
      </mesh>
    </group>
  );
}

function Pedestal({ position, height = 1 }: { position: [number, number, number]; height?: number }) {
  return (
    <mesh position={[position[0], position[1] + height / 2, position[2]]} castShadow receiveShadow>
      <boxGeometry args={[1.15, height, 1.15]} />
      <meshStandardMaterial color="#ece3d5" roughness={0.68} />
    </mesh>
  );
}

export default function ShowroomCanvas() {
  const [supported] = useState(() => {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  });
  const [mobile] = useState(() =>
    window.matchMedia("(max-width: 800px)").matches,
  );
  const [reducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const dpr = useMemo(
    () => (mobile ? mainShowroomScene.mobile.dpr : 1.5),
    [mobile],
  );

  if (!supported) return null;

  return (
    <Canvas
      className="showroom-canvas"
      dpr={dpr}
      shadows
      camera={{
        position: mainShowroomScene.camera.position,
        fov: 38,
        near: 0.1,
        far: 100,
      }}
      gl={{ antialias: !mobile, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#cbb99f"]} />
      <fog attach="fog" args={["#cbb99f", 12, 24]} />
      <ambientLight intensity={mainShowroomScene.lighting.ambientIntensity} />
      <directionalLight
        position={mainShowroomScene.lighting.sunPosition}
        intensity={mainShowroomScene.lighting.sunIntensity}
        castShadow
        shadow-mapSize-width={mobile ? 512 : 1024}
        shadow-mapSize-height={mobile ? 512 : 1024}
      />

      <mesh position={[0, -0.5, 0]} receiveShadow>
        <boxGeometry args={[18, 0.2, 14]} />
        <meshStandardMaterial color="#b6a58f" roughness={0.88} />
      </mesh>
      <mesh position={[0, 2.2, -5]} receiveShadow>
        <boxGeometry args={[15, 5.8, 0.25]} />
        <meshStandardMaterial color="#cfc1ae" roughness={0.86} />
      </mesh>

      <Arch position={[-5.2, 0, -1.5]} scale={1.05} />
      <Arch position={[5.2, 0, -1.5]} scale={1.05} />
      <Pedestal position={[2.2, 0, -0.8]} height={1.3} />
      <Pedestal position={[4.4, 0, -1.6]} height={0.85} />

      {!mobile && (
        <>
          <mesh position={[2.2, 2.05, -0.8]} castShadow>
            <capsuleGeometry args={[0.34, 1.7, 8, 16]} />
            <meshStandardMaterial color="#7d6564" roughness={0.72} />
          </mesh>
          <mesh position={[4.4, 1.55, -1.6]} castShadow>
            <capsuleGeometry args={[0.28, 1.25, 8, 16]} />
            <meshStandardMaterial color="#4e4140" roughness={0.72} />
          </mesh>
        </>
      )}

      {!reducedMotion && (
        <OrbitControls
          target={mainShowroomScene.camera.target}
          enablePan={false}
          enableZoom={!mobile}
          minDistance={7}
          maxDistance={13}
          maxPolarAngle={Math.PI * 0.58}
          minPolarAngle={Math.PI * 0.34}
        />
      )}
    </Canvas>
  );
}
