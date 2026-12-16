import { useEffect, useState } from "react";
import Card from "../components/common/Card.jsx";
import { apiFetch } from "../services/api.js";

export default function Dashboard() {
  const [status, setStatus] = useState("Conectando à API...");

  useEffect(() => {
    apiFetch("/health")
      .then((data) => setStatus(data.message))
      .catch(() => setStatus("Não foi possível conectar à API."));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl">Início</h1>
      <Card className="max-w-md">{status}</Card>
    </div>
  );
}