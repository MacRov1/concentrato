import React from 'react';
import { motion } from 'framer-motion';
import { Users, ShieldCheck } from 'lucide-react';

const GroupCard = ({ group, index, onClick }) => {
  if (!group) return null; // Previene render de datos nulos

  const allPacts = JSON.parse(localStorage.getItem('concentrato_pacts') || '[]');
  const activePact = allPacts.find(p => p.groupId === group.id && p.status === 'active');

  const miembrosCount = group.members?.length || group.miembros?.length || 0;

  const creatorName =
    JSON.parse(localStorage.getItem('concentrato_users') || '[]').find(
      u => u.id === group.createdBy || u.id === group.creador
    )?.name ||
    group.creador?.nombre ||
    'Desconocido';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -5, scale: 1.02 }}
      onClick={onClick}
      className="glass-effect rounded-xl p-6 cursor-pointer hover:shadow-2xl transition-all"
    >
      <h3 className="text-xl font-bold mb-2">{group.name || group.nombre}</h3>

      <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
        <div className="flex items-center gap-1">
          <Users className="w-4 h-4" />
          <span>{miembrosCount} miembros</span>
        </div>

        {activePact && (
          <div className="flex items-center gap-1 text-green-600">
            <ShieldCheck className="w-4 h-4" />
            <span>Pacto activo</span>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-400">Creado por: {creatorName}</p>
    </motion.div>
  );
};

export default GroupCard;
