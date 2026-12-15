import { Canvas } from '@react-three/fiber';
import { Bounds, OrbitControls, useGLTF } from '@react-three/drei';
import { Suspense, useMemo, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';

function Model({ url, wireframe }: { url: string; wireframe: boolean }) {
  const { scene } = useGLTF(url);
  const clone = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse(obj => {
      if (obj instanceof THREE.Mesh) {
        const src = obj.material;
        const materials = Array.isArray(src) ? src : [src];
        const cloned = materials.map(material => {
          const m = material.clone();
          if ('wireframe' in m) (m as THREE.MeshStandardMaterial).wireframe = wireframe;
          return m;
        });
        obj.material = Array.isArray(src) ? cloned : cloned[0];
      }
    });
    return copy;
  }, [scene, wireframe]);
  return <Bounds fit clip observe margin={1.2}><primitive object={clone}/></Bounds>;
}

export default function ModelViewer({ url }: { url: string }) {
  const [wireframe, setWireframe] = useState(false);
  const [bright, setBright] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  return <div className="model-viewer">
    <div className="model-toolbar">
      <button className={wireframe ? 'active' : ''} type="button" onClick={() => setWireframe(!wireframe)} aria-pressed={wireframe}>Wireframe {wireframe ? 'on' : 'off'}</button>
      <button type="button" onClick={() => setBright(!bright)} aria-pressed={bright}>Light {bright ? 'studio' : 'soft'}</button>
      <button type="button" onClick={() => setResetKey(v => v+1)} aria-label="Reset camera"><RotateCcw size={15}/></button>
    </div>
    <Canvas key={resetKey} camera={{ position: [3, 2, 5], fov: 48 }} gl={{ antialias: true }} dpr={[1, 1.8]}>
      <color attach="background" args={['#101824']}/>
      <ambientLight intensity={bright ? 1.3 : .35}/>
      <directionalLight position={[5, 8, 5]} intensity={bright ? 2.3 : .6}/>
      <directionalLight position={[-4, -2, -3]} intensity={bright ? .8 : .2} color="#5aa9ff"/>
      <Suspense fallback={null}><Model url={url} wireframe={wireframe}/></Suspense>
      <OrbitControls makeDefault enableDamping/>
      <gridHelper args={[10, 20, '#344861', '#263445']} position={[0, -1.5, 0]}/>
    </Canvas>
    <div className="model-hint">DRAG TO ROTATE · SCROLL TO ZOOM</div>
  </div>;
}
