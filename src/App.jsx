import { useRef, useEffect } from "react";
import { initCanvas } from "./canvas";

export default function App() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const engine = initCanvas(canvasRef.current);
     engine.startAnimation();
    return () => engine.stopAnimation();
  }, []);

  return (
    <div>
      <canvas ref={canvasRef} width={innerWidth} height={innerHeight}></canvas>
    </div>
  );
}