import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { motion } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import CreatePactDialog from "@/components/CreatePactDialog";
import { ArrowLeft, Plus, CheckCircle, Clock, XCircle, Users, Mail, X, BarChart3 } from "lucide-react";

const GroupDetailsPage = () => {
  const { id: groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [group, setGroup] = useState(null);
  const [pacts, setPacts] = useState([]);
  const [members, setMembers] = useState([]);
  const [usageTime, setUsageTime] = useState("");
  const [showCreatePact, setShowCreatePact] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedPact, setSelectedPact] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [isSending, setIsSending] = useState(false);

  // map por pacto: { [pactId]: boolean }
  const [usageToday, setUsageToday] = useState({});
  const [usageLoading, setUsageLoading] = useState({}); // { [pactId]: boolean }

  useEffect(() => {
    loadGroupDetails();
  }, [groupId]);

  const loadGroupDetails = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/grupos/detalle/${groupId}`);
      if (!res.ok) throw new Error("Grupo no encontrado");
      const data = await res.json();
      setGroup(data);
      setMembers(data.miembros || []);
    } catch (error) {
      console.error("Error al cargar grupo:", error);
      navigate("/groups");
    }

    try {
      const pactRes = await fetch(`http://localhost:5000/api/pactos/grupo/${groupId}`);
      if (pactRes.ok) {
        const pactData = await pactRes.json();
        setPacts(pactData || []);

        // Para cada pacto activo, cargar si ya registró hoy
        const activos = (pactData || []).filter((p) => p.estado === "activo");
        activos.forEach((p) => checkUsageToday(p._id));
      }
    } catch (error) {
      console.error("Error pactos:", error);
    }
  };

  // === Consulta si ya registró hoy para un pacto ===
  const checkUsageToday = async (pactId) => {
    setUsageLoading((prev) => ({ ...prev, [pactId]: true }));
    try {
      const res = await fetch(
        `http://localhost:5000/api/pactos/${pactId}/uso/hoy?userId=${user.id}`
      );
      const data = await res.json();
      setUsageToday((prev) => ({ ...prev, [pactId]: !!data.registradoHoy }));
    } catch (e) {
      // fail silently
    } finally {
      setUsageLoading((prev) => ({ ...prev, [pactId]: false }));
    }
  };

  // === ENVIAR INVITACIÓN ===
  const handleSendInvitation = async () => {
    if (!inviteEmail.trim()) {
      toast({ title: "Email vacío", description: "Ingresá un correo válido.", variant: "destructive" });
      return;
    }
    setIsSending(true);
    try {
      const res = await fetch(`http://localhost:5000/api/invitaciones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grupoId: groupId,
          deId: user.id,
          paraEmail: inviteEmail.trim().toLowerCase(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al enviar invitación");

      toast({ title: "Invitación enviada", description: `Se envió a ${inviteEmail}` });
      setInviteEmail("");
      loadGroupDetails();
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSending(false);
    }
  };

  // === CANCELAR INVITACIÓN ===
  const handleCancelInvitation = async (invId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/invitaciones/${invId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al cancelar invitación");
      toast({ title: "Invitación cancelada" });
      loadGroupDetails();
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  // === CREAR PACTO ===
  const handleCreatePact = async (pactData) => {
    try {
      const res = await fetch("http://localhost:5000/api/pactos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...pactData,
          grupo: groupId,
          creador: user.id,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al crear pacto");

      toast({ title: "Pacto creado", description: "Esperando aceptación de los miembros." });
      setShowCreatePact(false);
      loadGroupDetails();
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  // === ACEPTAR PACTO ===
  const handleAcceptPact = async (pactId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/pactos/${pactId}/aceptar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      const data = await res.json();
      toast({ title: data.message });
      loadGroupDetails();
    } catch (error) {
      toast({ title: "Error", description: "No se pudo aceptar el pacto", variant: "destructive" });
    }
  };

  // === REGISTRAR USO ===
  const handleRegisterUsage = async (pactId) => {
    if (!usageTime.trim()) {
      toast({ title: "Campo vacío", description: "Ingresá los minutos usados.", variant: "destructive" });
      return;
    }
    try {
      const res = await fetch(`http://localhost:5000/api/pactos/${pactId}/uso`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, minutos: parseInt(usageTime) }),
      });
      const data = await res.json();
      toast({
        title: res.ok ? "Uso registrado" : "Error",
        description: data.message,
        variant: res.ok ? "default" : "destructive",
      });
      if (res.ok) {
        setUsageTime("");
        // Marcar “registrado hoy” y/o reconsultar backend
        setUsageToday((prev) => ({ ...prev, [pactId]: true }));
        // opcional: await checkUsageToday(pactId);
      }
    } catch (err) {
      toast({ title: "Error", description: "No se pudo registrar el uso", variant: "destructive" });
    }
  };

  // === HISTORIAL ===
  const handleShowHistory = async (pact) => {
    try {
      const res = await fetch(`http://localhost:5000/api/pactos/${pact._id}/historial`);
      const data = await res.json();
      setSelectedPact(pact);
      setHistoryData(data.registros || []);
      setShowHistory(true);
    } catch (error) {
      toast({ title: "Error", description: "No se pudo cargar el historial", variant: "destructive" });
    }
  };

  if (!group)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Cargando grupo...</p>
      </div>
    );

  const hasActiveOrPending = pacts.some((p) => ["activo", "pendiente"].includes(p.estado));

  return (
    <>
      <Helmet>
        <title>{group?.nombre ? `${group.nombre} - ConcenTrato` : "Grupo - ConcenTrato"}</title>
      </Helmet>

      <div className="min-h-screen pb-12">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Button variant="ghost" onClick={() => navigate("/groups")} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" /> Volver a Grupos
          </Button>

          {/* === INFO GENERAL === */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="text-4xl font-bold mb-2">{group.nombre}</h1>
            <p className="text-gray-600 mb-4">{group.descripcion || "Grupo sin descripción"}</p>

            {/* === INTEGRANTES === */}
            <div className="glass-effect rounded-2xl p-6 mb-8">
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-5 h-5 text-[#00AEEF]" />
                <h2 className="text-xl font-semibold">Integrantes del grupo</h2>
              </div>

              {members.length === 0 ? (
                <p className="text-gray-500">No hay integrantes en este grupo.</p>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {members.map((m) => (
                    <li key={m._id} className="py-3 flex justify-between items-center">
                      <div>
                        <p className="font-medium">{m.nombre}</p>
                        <p className="text-sm text-gray-500">{m.email}</p>
                      </div>
                      {m._id === group.creador?._id && (
                        <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-md">Creador</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* === INVITACIONES === */}
            <div className="glass-effect rounded-2xl p-6 mb-8 border border-dashed border-blue-200">
              <div className="flex items-center gap-2 mb-3">
                <Mail className="w-5 h-5 text-blue-500" />
                <h2 className="text-xl font-semibold text-blue-700">Invitaciones</h2>
              </div>

              <div className="flex gap-2 mb-4">
                <Input
                  type="email"
                  placeholder="Correo del usuario"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                <Button
                  onClick={handleSendInvitation}
                  disabled={isSending}
                  className="utec-gradient flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  {isSending ? "Enviando..." : "Invitar"}
                </Button>
              </div>

              {group.invitadosPendientes?.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                  {group.invitadosPendientes.map((inv) => (
                    <li key={inv._id} className="py-3 flex justify-between items-center">
                      <div>
                        <p className="font-medium text-gray-700">{inv.para_email}</p>
                        <p className="text-sm text-gray-500">
                          Invitado por: {inv.de?.nombre || "—"} ({inv.de?.email || "—"})
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 border-red-300 hover:bg-red-100"
                        onClick={() => handleCancelInvitation(inv._id)}
                      >
                        <X className="w-4 h-4" /> Cancelar
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No hay invitaciones pendientes.</p>
              )}
            </div>
          </motion.div>

          {/* === PACTOS === */}
          {pacts.length === 0 ? (
            <div className="glass-effect rounded-2xl p-12 text-center">
              <h2 className="text-2xl font-bold mb-4">No hay pactos en este grupo</h2>
              <Button
                onClick={() => setShowCreatePact(true)}
                className="utec-gradient"
                disabled={hasActiveOrPending}
                title={hasActiveOrPending ? "Ya hay un pacto activo o pendiente" : ""}
              >
                <Plus className="mr-2" /> Crear Pacto
              </Button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Pactos del grupo</h2>
                <Button
                  onClick={() => setShowCreatePact(true)}
                  className="utec-gradient"
                  disabled={hasActiveOrPending}
                  title={hasActiveOrPending ? "Ya hay un pacto activo o pendiente" : ""}
                >
                  <Plus className="mr-2" /> Nuevo Pacto
                </Button>
              </div>

              {pacts.map((pact) => (
                <div key={pact._id} className="glass-effect rounded-2xl p-8 space-y-6">
                  <h3 className="text-2xl font-bold">{pact.nombre}</h3>
                  <p className="text-gray-600">{pact.descripcion}</p>

                  {/* Info del pacto (igual estilo que arriba) */}
                  <div className="grid md:grid-cols-3 gap-4 text-center mb-2">
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-gray-500">Límite diario</p>
                      <p className="font-semibold">{pact.limite_tiempo} min</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-gray-500">Recompensa</p>
                      <p className="font-semibold">{pact.recompensa}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-gray-500">Castigo</p>
                      <p className="font-semibold">{pact.castigo}</p>
                    </div>
                  </div>

                  {/* === ESTADO === */}
                  {pact.estado === "pendiente" && (
                    <div className="bg-yellow-50 border border-yellow-300 p-4 rounded-lg">
                      <p className="font-semibold text-yellow-800 mb-3">
                        Este pacto aún no está activo. Aceptalo para participar.
                      </p>
                      <Button
                        onClick={() => handleAcceptPact(pact._id)}
                        className="bg-yellow-600 hover:bg-yellow-700 text-white"
                      >
                        Aceptar pacto
                      </Button>

                      <div className="mt-4">
                        <p className="font-semibold text-gray-700 mb-2">
                          Progreso de aceptación:
                        </p>
                        {members.map((m) => {
                          const accepted = pact.aceptados?.includes(m._id);
                          return (
                            <div
                              key={m._id}
                              className="flex items-center justify-between py-1 border-b border-gray-100"
                            >
                              <span>{m.nombre}</span>
                              {accepted ? (
                                <CheckCircle className="text-green-500 w-5 h-5" />
                              ) : (
                                <Clock className="text-yellow-500 w-5 h-5" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {pact.estado === "activo" && (
                    <div className="p-4 bg-green-50 border border-green-300 rounded-lg space-y-3">
                      <p className="text-green-800 font-semibold">✅ Pacto activo</p>

                      <div className="flex flex-wrap items-center gap-2">
                        <Input
                          type="number"
                          placeholder="Minutos usados hoy"
                          value={usageTime}
                          onChange={(e) => setUsageTime(e.target.value)}
                          className="max-w-[200px]"
                          disabled={usageToday[pact._id]}
                        />
                        <Button
                          onClick={() => handleRegisterUsage(pact._id)}
                          disabled={
                            usageLoading[pact._id] ||
                            usageToday[pact._id] ||
                            !usageTime.trim()
                          }
                        >
                          {usageToday[pact._id] ? "Registrado" : "Registrar"}
                        </Button>

                        <Button
                          variant="outline"
                          onClick={() => handleShowHistory(pact)}
                          className="flex items-center gap-2"
                        >
                          <BarChart3 className="w-4 h-4" />
                          Historial
                        </Button>

                        {usageToday[pact._id] && (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-md">
                            Registrado hoy
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {pact.estado === "finalizado" && (
                    <div className="p-4 bg-gray-100 border border-gray-300 rounded-lg flex items-center gap-2">
                      <CheckCircle className="text-gray-500" />
                      <p className="text-gray-700 font-semibold">El pacto ha finalizado.</p>
                      <Button variant="outline" onClick={() => handleShowHistory(pact)}>
                        Ver historial
                      </Button>
                    </div>
                  )}

                  {pact.estado === "expirado" && (
                    <div className="p-4 bg-red-50 border border-red-300 rounded-lg flex items-center gap-2">
                      <XCircle className="text-red-500" />
                      <p className="text-red-800 font-semibold">
                        El pacto expiró antes de ser aceptado por todos.
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* === DIALOGOS === */}
          <CreatePactDialog
            open={showCreatePact}
            onOpenChange={setShowCreatePact}
            onCreatePact={handleCreatePact}
          />

          {/* === HISTORIAL DIALOG === */}
          <Dialog open={showHistory} onOpenChange={setShowHistory}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-2xl">
                  Historial — {selectedPact?.nombre || "Pacto"}
                </DialogTitle>
              </DialogHeader>

              {historyData.length === 0 ? (
                <p className="text-gray-500 mt-2">No hay registros aún.</p>
              ) : (
                <ul className="divide-y divide-gray-200 mt-4">
                  {historyData.map((r, i) => (
                    <li key={i} className="py-2 flex justify-between">
                      <span>
                        <strong>{r.usuario?.nombre}</strong> — {r.usuario?.email}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(r.fecha).toLocaleDateString()} — {r.minutos} min
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </>
  );
};

export default GroupDetailsPage;
