import React from "react";
import { motion } from "framer-motion";
import {
  Users,
  Target,
  Flame,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

const PactCard = ({ pact, index, onClick }) => {
  // === Cálculos de progreso ===
  const fechaInicio = new Date(pact.fecha_activacion || pact.createdAt);
  const ahora = new Date();
  const diffMs = ahora - fechaInicio;
  const diasActivos = Math.max(Math.floor(diffMs / (1000 * 60 * 60 * 24)), 0);
  const duracion = pact.duracion_dias || 1;
  const diasRestantes = Math.max(duracion - diasActivos, 0);
  const progreso = Math.min((diasActivos / duracion) * 100, 100);

  // === Color dinámico según progreso ===
  let barraColor = "from-green-400 to-green-600";
  if (progreso >= 50 && progreso < 85)
    barraColor = "from-yellow-400 to-yellow-600";
  else if (progreso >= 85) barraColor = "from-red-400 to-red-600";

  // === Estado visual ===
  let estadoColor = "bg-gray-400";
  let estadoTexto = "Desconocido";

  if (pact.estado === "activo") {
    estadoColor = "bg-green-500";
    estadoTexto = "Activo";
  } else if (pact.estado === "pendiente") {
    estadoColor = "bg-yellow-500";
    estadoTexto = "Pendiente";
  } else if (pact.estado === "finalizado") {
    estadoColor = "bg-blue-500";
    estadoTexto = "Finalizado";
  } else if (pact.estado === "expirado") {
    estadoColor = "bg-red-500";
    estadoTexto = "Expirado";
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      className="glass-effect rounded-xl p-6 cursor-pointer hover:shadow-2xl transition-all"
    >
      {/* === Encabezado === */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold mb-1">
            {pact.nombre || pact.name || "Pacto sin nombre"}
          </h3>
          <p className="text-gray-600 text-sm">
            {pact.descripcion || pact.description || "Sin descripción"}
          </p>
        </div>

        <div
          className={`flex items-center gap-1 px-3 py-1 rounded-full text-white text-sm ${estadoColor}`}
        >
          {pact.estado === "activo" && <Flame className="w-4 h-4" />}
          {pact.estado === "finalizado" && <CheckCircle className="w-4 h-4" />}
          {pact.estado === "expirado" && <XCircle className="w-4 h-4" />}
          {pact.estado === "pendiente" && <Clock className="w-4 h-4" />}
          <span className="font-bold">{estadoTexto}</span>
        </div>
      </div>

      {/* === Info general === */}
      <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
        <div className="flex items-center gap-1">
          <Users className="w-4 h-4" />
          <span>{pact.miembros?.length || pact.members?.length || 1} miembros</span>
        </div>
        <div className="flex items-center gap-1">
          <Target className="w-4 h-4" />
          <span>{pact.meta || pact.goal || `${pact.limite_tiempo} min/día`}</span>
        </div>
      </div>

      {/* === Barra de progreso === */}
      {pact.estado === "activo" && (
        <div className="mt-2">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>
              Día {diasActivos + 1} de {duracion}
            </span>
            <span>
              {diasRestantes > 0
                ? `${diasRestantes} día${diasRestantes !== 1 ? "s" : ""} restantes`
                : "Último día"}
            </span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progreso}%` }}
              transition={{ duration: 0.8 }}
              className={`h-2 bg-gradient-to-r ${barraColor}`}
            />
          </div>
        </div>
      )}

      {/* === Puntos y racha === */}
      <div className="mt-5 pt-4 border-t border-gray-200 flex justify-between items-center">
        <div className="flex flex-col">
          <span className="text-sm text-gray-600">Puntos</span>
          <span className="font-bold text-lg text-[#00AEEF]">
            {pact.puntos || pact.points || 0}
          </span>
        </div>

        <div className="flex items-center gap-1 bg-gradient-to-r from-orange-500 to-red-500 px-3 py-1 rounded-full text-white text-sm">
          <Flame className="w-4 h-4" />
          <span className="font-bold">{pact.streak || 0}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default PactCard;
