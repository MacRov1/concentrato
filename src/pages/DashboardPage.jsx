import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import Navbar from "@/components/Navbar";
import StatsCard from "@/components/StatsCard";
import PactCard from "@/components/PactCard";
import NotificationItem from "@/components/NotificationItem";
import { Target, Users, Award, TrendingUp, Bell, Check, X } from "lucide-react";

//--------------------------------------------------------------------------------
//Logica del dashboar, lo que hace es que carga los pactos, notificaciones e invitaciones pendientes
//ademas de manejar la respuesta a las invitaciones y mostrar las estadisticas
const DashboardPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [pacts, setPacts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [stats, setStats] = useState({
    activePacts: 0,
    totalPoints: 0,
    achievements: 0,
    streak: 0,
  });

  //-----------------------------------------------------------------------------------
  //Carga los pactos, notificaciones e invitaciones pendientes al cargar el usuario
  useEffect(() => {
    if (user?.id) {
      loadPacts();
      loadNotifications();
      loadInvitations();
    }
  }, [user]);

  //-----------------------------------------------------------------------------------
  //Cargar pactos y calcular estadísticas
  const loadPacts = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/grupos/con-pactos/${user.id}`);
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Error al obtener grupos con pactos");

      // Extraer todos los pactos de los grupos
      const allPacts = data.flatMap((g) =>
        (g.pactos || []).map((p) => ({ ...p, grupoNombre: g.nombre }))
      );

      setPacts(allPacts);

  //-----------------------------------------------------------------------------------
      // Calcular estadísticas
      const activePacts = allPacts.filter((p) => p.estado === "activo");
      const totalPoints = activePacts.reduce((sum, p) => sum + (p.puntos || 0), 0);
      const achievements = Math.floor(totalPoints / 100);
      const streak =
        activePacts.length > 0
          ? Math.max(...activePacts.map((p) => p.streak || 0))
          : 0;

      setStats({
        activePacts: activePacts.length,
        totalPoints,
        achievements,
        streak,
      });
    } catch (error) {
      console.error("Error al cargar pactos:", error);
    }
  };


  //-----------------------------------------------------------------------------------
  // Cargar notificaciones
  const loadNotifications = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/notificaciones/${user.id}`);
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Error al obtener notificaciones");

      const sorted = data.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
      setNotifications(sorted.slice(0, 5));
    } catch (error) {
      console.error("Error al cargar notificaciones:", error);
    }
  };

  // -----------------------------------------------------------------------------------
  // Cargar invitaciones pendientes
  const loadInvitations = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/invitaciones/${user.email}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Error al cargar invitaciones");
      setInvitations(data);
    } catch (err) {
      console.error("Error al obtener invitaciones:", err);
    }
  };

  //-----------------------------------------------------------------------------------
  // Manejar respuesta a invitaciones, se acepta o rechaza la invitación
  const handleInvitationResponse = async (invId, accept) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/invitaciones/${invId}/responder`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ aceptar: accept, userId: user.id }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      toast({
        title: accept ? "✅ Invitación aceptada" : "❌ Invitación rechazada",
        description: accept
          ? "Te has unido al grupo correctamente."
          : "Has rechazado la invitación.",
      });

      loadInvitations();
      loadPacts();
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  //-----------------------------------------------------------------------------------
  // Datos para las tarjetas de estadísticas
  const statsData = [
    {
      icon: Target,
      label: "Pactos activos",
      value: stats.activePacts,
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: Award,
      label: "Puntos totales",
      value: stats.totalPoints,
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: TrendingUp,
      label: "Mejor racha",
      value: `${stats.streak} días`,
      color: "from-orange-500 to-red-500",
    },
    {
      icon: Users,
      label: "Logros",
      value: stats.achievements,
      color: "from-green-500 to-emerald-500",
    },
  ];

  return (
    <>
      <Helmet>
        <title>Dashboard - ConcenTrato</title>
        <meta
          name="description"
          content="Gestiona tus pactos grupales y visualiza tu progreso en ConcenTrato."
        />
      </Helmet>

      <div className="min-h-screen pb-12">
        <Navbar />

        <main className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold mb-2">
              ¡Hola,{" "}
              <span className="bg-gradient-to-r from-[#00AEEF] to-cyan-600 bg-clip-text text-transparent">
                {user.name}
              </span>
              ! 👋
            </h1>
            <p className="text-gray-600 text-lg">
              Aquí está tu resumen de concentración.
            </p>
          </motion.div>

          {/* === Estadísticas === */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {statsData.map((stat, index) => (
              <StatsCard key={index} {...stat} index={index} />
            ))}
          </div>

          {/* === INVITACIONES PENDIENTES === */}
          {invitations.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-effect rounded-2xl p-6 mb-12"
            >
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Users className="w-6 h-6 text-[#00AEEF]" />
                Invitaciones pendientes
              </h2>

              <div className="space-y-3">
                {invitations.map((inv) => (
                  <div
                    key={inv._id}
                    className="flex justify-between items-center bg-blue-50 p-4 rounded-lg border border-blue-200"
                  >
                    <div>
                      <p className="font-semibold text-blue-900">
                        {inv.grupo?.nombre || "Grupo desconocido"}
                      </p>
                      <p className="text-sm text-gray-600">
                        Invitado por: {inv.de?.nombre || "Usuario"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-green-500 hover:bg-green-600 text-white"
                        onClick={() => handleInvitationResponse(inv._id, true)}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleInvitationResponse(inv._id, false)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          <div className="grid lg:grid-cols-3 gap-8">
            {/* === Pactos === */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold mb-6">Tus pactos activos</h2>
              {pacts.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-effect rounded-2xl p-12 text-center"
                >
                  <div className="w-20 h-20 utec-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                    <Target className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">
                    Aún no tienes pactos activos
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Únete a un grupo o crea uno para empezar a hacer pactos.
                  </p>
                  <Button
                    onClick={() => navigate("/groups")}
                    className="utec-gradient hover:opacity-90 transition-opacity"
                    size="lg"
                  >
                    Ir a Grupos
                  </Button>
                </motion.div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {pacts.map((pact, index) => (
                    <PactCard
                      key={pact._id}
                      pact={pact}
                      index={index}
                      onClick={() => navigate(`/group/${pact.grupo?._id}`)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* === Notificaciones === */}
            <div className="lg:col-span-1">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Bell className="w-6 h-6" />
                Notificaciones
              </h2>
              <div className="glass-effect rounded-2xl p-6 space-y-4">
                {notifications.length > 0 ? (
                  notifications.map((notif, index) => (
                    <NotificationItem
                      key={notif._id}
                      notification={notif}
                      index={index}
                    />
                  ))
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <Bell className="mx-auto w-12 h-12 text-gray-300 mb-2" />
                    <p>No hay notificaciones nuevas.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default DashboardPage;
