import { Suspense } from "react";
import { Canvas, useLoader } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  useGLTF,
  Grid,
} from "@react-three/drei";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { motion } from "framer-motion";

interface ThreeDViewerProps {
  meshUrl: string | null;
  format: "glb" | "obj";
}

function GLBModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} scale={1} />;
}

function OBJModel({ url }: { url: string }) {
  const obj = useLoader(OBJLoader, url);
  return <primitive object={obj} scale={1} />;
}

function ViewerContent({
  url,
  format,
}: {
  url: string;
  format: "glb" | "obj";
}) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      <directionalLight position={[-5, -5, -5]} intensity={0.3} />
      <Environment preset="city" />
      <Suspense
        fallback={
          <mesh>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#06b6d4" wireframe />
          </mesh>
        }
      >
        {format === "obj" ? (
          <OBJModel url={url} />
        ) : (
          <GLBModel url={url} />
        )}
      </Suspense>
      <Grid
        args={[10, 10]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#06b6d4"
        sectionSize={2}
        sectionThickness={1}
        sectionColor="#8b5cf6"
        fadeDistance={15}
        fadeStrength={1}
        infiniteGrid
      />
      <OrbitControls
        autoRotate
        autoRotateSpeed={2}
        enableDamping
        dampingFactor={0.05}
        minDistance={2}
        maxDistance={20}
      />
    </>
  );
}

export function ThreeDViewer({ meshUrl, format }: ThreeDViewerProps) {
  if (!meshUrl) {
    return (
      <motion.div
        className="flex aspect-video w-full items-center justify-center rounded-2xl border border-dashed border-white/20 bg-white/5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <p className="text-white/50">No mesh to display</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <Canvas
        camera={{ position: [3, 2, 5], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ViewerContent url={meshUrl} format={format} />
      </Canvas>
    </motion.div>
  );
}
