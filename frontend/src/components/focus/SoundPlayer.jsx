import { useState } from "react";
import { playSound, setVolume, stopSound } from "../../services/soundService.js";
import Button from "../common/Button.jsx";
import Card from "../common/Card.jsx";

export default function SoundPlayer() {
  const [volume, setLevel] = useState(0.3);

  return (
    <Card className="space-y-3">
      <h2 className="text-xl">Sons ambientes</h2>
      <div className="flex flex-wrap gap-2">
        {[["rain", "Chuva"], ["brown", "Ruído grave"], ["white", "Ruído branco"]].map(([type, label]) => (
          <Button key={type} variant="secondary" onClick={() => playSound(type, volume)}>{label}</Button>
        ))}
        <Button onClick={stopSound}>Parar</Button>
      </div>
      <label className="block text-sm">
        Volume
        <input type="range" min="0" max="1" step="0.05" value={volume} className="ml-2 accent-ink"
          onChange={(e) => { setLevel(Number(e.target.value)); setVolume(Number(e.target.value)); }} />
      </label>
    </Card>
  );
}