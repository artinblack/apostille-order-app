"use client";

import { useRef, useCallback } from "react";
import SignatureCanvas from "react-signature-canvas";

interface Props {
  value: string;
  onChange: (dataUrl: string) => void;
}

export default function SignaturePad({ value, onChange }: Props) {
  const padRef = useRef<SignatureCanvas>(null);

  const handleEnd = useCallback(() => {
    if (padRef.current) {
      onChange(padRef.current.toDataURL("image/png"));
    }
  }, [onChange]);

  function clear() {
    padRef.current?.clear();
    onChange("");
  }

  return (
    <div className="space-y-2">
      <div className="border-2 border-slate-200 rounded-xl overflow-hidden bg-white">
        <SignatureCanvas
          ref={padRef}
          penColor="#1a1a2e"
          canvasProps={{ className: "w-full h-32 touch-none", style: { width: "100%", height: 128 } }}
          onEnd={handleEnd}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Draw your signature above</span>
        <button onClick={clear} className="text-red-500 hover:text-red-700 font-medium">
          Clear
        </button>
      </div>
      {value && (
        <p className="text-xs text-green-600 font-medium">✓ Signature captured</p>
      )}
    </div>
  );
}
