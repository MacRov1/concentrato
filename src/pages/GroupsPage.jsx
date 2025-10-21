import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import { Plus, Users, Check, X, Mail } from "lucide-react";
import GroupCard from "@/components/GroupCard";
const GroupsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [groups, setGroups] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  const [createdGroupId, setCreatedGroupId] = useState(null);

  // campos del modal
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDesc, setNewGroupDesc] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitedEmails, setInvitedEmails] = useState([]);

  useEffect(() => {
    if (user?.id) {
      loadGroups();
      loadInvitations();
    }
  }, [user]);

  //---------------------------------------------------------------------------------------
  //Obtener grupos del usuario
  const loadGroups = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/grupos/${user.id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al cargar grupos");
      setGroups(data);
    } catch (err) {
      console.error(err);
      toast({
        title: "Error",
        description: "No se pudieron cargar los grupos",
        variant: "destructive",
      });
    }
  };

  //---------------------------------------------------------------------------------------------------
  //Obtener invitaciones
  const loadInvitations = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/invitaciones/${user.email}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al cargar invitaciones");
      setInvitations(data);
    } catch (err) {
      console.error(err);
    }
  };

  //-----------------------------------------------------------------------------------------------
  //Agregar email a la lista de invitados
  const handleAddInvite = () => {
    if (!inviteEmail.trim() || !inviteEmail.includes("@")) {
      toast({
        title: "Correo inválido",
        description: "Por favor ingresa un correo electrónico válido.",
        variant: "destructive",
      });
      return;
    }

    if (invitedEmails.includes(inviteEmail.trim().toLowerCase())) {
      toast({
        title: "Duplicado",
        description: "Este correo ya fue agregado.",
        variant: "destructive",
      });
      return;
    }

    setInvitedEmails([...invitedEmails, inviteEmail.trim().toLowerCase()]);
    setInviteEmail("");
  };

  const handleRemoveInvite = (email) => {
    setInvitedEmails(invitedEmails.filter((e) => e !== email));
  };

  //------------------------------------------------------------------------------------------
  //Crear grupo e invitar
  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) {
      toast({
        title: "Error",
        description: "El nombre del grupo no puede estar vacío.",
        variant: "destructive",
      });
      return;
    }

    try {
      // 1️⃣ Crear el grupo
      const res = await fetch("http://localhost:5000/api/grupos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: newGroupName,
          descripcion: newGroupDesc,
          creadorId: user.id,
          miembros: [user.id],
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al crear grupo");

      const nuevoGrupoId = data._id;

      //Enviar invitaciones si hay correos
      if (invitedEmails.length > 0) {
        for (const email of invitedEmails) {
          await fetch("http://localhost:5000/api/invitaciones", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              grupoId: nuevoGrupoId,
              deId: user.id,
              paraEmail: email,
            }),
          });
        }
      }

      toast({
        title: "✅ Grupo creado",
        description:
          invitedEmails.length > 0
            ? `${data.nombre} fue creado y se enviaron ${invitedEmails.length} invitaciones.`
            : `${data.nombre} fue creado exitosamente.`,
      });

      // limpiar campos
      setShowCreateGroup(false);
      setNewGroupName("");
      setNewGroupDesc("");
      setInvitedEmails([]);
      loadGroups();
    } catch (err) {
      console.error(err);
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  //--------------------------------------------------------------------------------------
  //Aceptar/Rechazar invitación
  const handleInvitation = async (invId, accept) => {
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

      toast({ title: accept ? "Te uniste al grupo" : "Invitación rechazada" });
      loadGroups();
      loadInvitations();
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Helmet>
        <title>Mis Grupos - ConcenTrato</title>
      </Helmet>

      <div className="min-h-screen pb-12">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          {/* === HEADER === */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-between items-center mb-8"
          >
            <h1 className="text-4xl font-bold">Mis Grupos</h1>

            <Dialog open={showCreateGroup} onOpenChange={setShowCreateGroup}>
              <DialogTrigger asChild>
                <Button className="utec-gradient">
                  <Plus className="mr-2 h-4 w-4" /> Crear Grupo
                </Button>
              </DialogTrigger>

              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle className="text-2xl mb-2">Crear Nuevo Grupo</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="groupName">Nombre del Grupo</Label>
                    <Input
                      id="groupName"
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      placeholder="Ej: Equipo de Cálculo II"
                    />
                  </div>

                  <div>
                    <Label htmlFor="groupDesc">Descripción</Label>
                    <Input
                      id="groupDesc"
                      value={newGroupDesc}
                      onChange={(e) => setNewGroupDesc(e.target.value)}
                      placeholder="Ej: Grupo para practicar sin distracciones"
                    />
                  </div>

                  {/* === SECCIÓN SIMPLE DE INVITACIONES === */}
                  <div className="border-t pt-4">
                    <Label>Enviar invitaciones por correo</Label>

                    <div className="flex gap-2 mt-2">
                      <Input
                        placeholder="Correo electrónico..."
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                      />
                      <Button
                        variant="outline"
                        onClick={async () => {
                          const email = inviteEmail.trim().toLowerCase();

                          if (!email || !email.includes("@")) {
                            toast({
                              title: "Correo inválido",
                              description: "Por favor ingresa un correo válido.",
                              variant: "destructive",
                            });
                            return;
                          }

                          try {
                            // Primero validar que haya grupo (si ya fue creado)
                            if (!newGroupName.trim()) {
                              toast({
                                title: "Falta el nombre del grupo",
                                description: "Debes ingresar el nombre antes de enviar invitaciones.",
                                variant: "destructive",
                              });
                              return;
                            }

                            // Crear grupo si aún no existe
                            let grupoId = null;
                            if (!createdGroupId) {
                              const res = await fetch("http://localhost:5000/api/grupos", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  nombre: newGroupName,
                                  descripcion: newGroupDesc,
                                  creadorId: user.id,
                                  miembros: [user.id],
                                }),
                              });

                              const data = await res.json();
                              if (!res.ok) throw new Error(data.message || "Error al crear grupo");
                              grupoId = data._id;
                              setCreatedGroupId(data._id);
                              toast({
                                title: "✅ Grupo creado",
                                description: `Grupo "${data.nombre}" creado correctamente.`,
                              });
                            } else {
                              grupoId = createdGroupId;
                            }

                            // Enviar invitación
                            const resInvite = await fetch("http://localhost:5000/api/invitaciones", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                grupoId,
                                deId: user.id,
                                paraEmail: email,
                              }),
                            });

                            const dataInvite = await resInvite.json();
                            if (!resInvite.ok) throw new Error(dataInvite.message);

                            toast({
                              title: "📧 Invitación enviada",
                              description: `Se envió una invitación a ${email}.`,
                            });

                            setInvitedEmails([...invitedEmails, email]);
                            setInviteEmail("");
                          } catch (err) {
                            toast({
                              title: "Error",
                              description: err.message,
                              variant: "destructive",
                            });
                          }
                        }}
                      >
                        Enviar invitación
                      </Button>
                    </div>

                    {invitedEmails.length > 0 && (
                      <div className="mt-3 space-y-1">
                        {invitedEmails.map((email) => (
                          <div
                            key={email}
                            className="flex justify-between items-center bg-slate-100 px-3 py-2 rounded-lg"
                          >
                            <span>{email}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setInvitedEmails(invitedEmails.filter((e) => e !== email))
                              }
                            >
                              <X className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* === BOTÓN FINAL === */}
                  <Button
                    onClick={() => {
                      setShowCreateGroup(false);
                      setNewGroupName("");
                      setNewGroupDesc("");
                      setInvitedEmails([]);
                      setCreatedGroupId(null);
                      loadGroups();
                    }}
                    className="w-full utec-gradient mt-4"
                  >
                    Finalizar
                  </Button>
                </div>
              </DialogContent>

            </Dialog>
          </motion.div>

          {/* === INVITACIONES === */}
          {invitations.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-8"
            >
              <h2 className="text-2xl font-bold mb-4">
                Invitaciones Pendientes
              </h2>
              <div className="glass-effect rounded-2xl p-6 space-y-4">
                {invitations.map((inv) => (
                  <div
                    key={inv._id}
                    className="flex justify-between items-center p-3 bg-blue-50 rounded-lg"
                  >
                    <p>
                      <span className="font-semibold">{inv.de.nombre}</span> te
                      invitó a{" "}
                      <span className="font-semibold">{inv.grupo.nombre}</span>.
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-green-500 hover:bg-green-600"
                        onClick={() => handleInvitation(inv._id, true)}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleInvitation(inv._id, false)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* === GRUPOS === */}
          {groups.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center glass-effect p-12 rounded-2xl"
            >
              <Users className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h2 className="text-2xl font-bold">No estás en ningún grupo</h2>
              <p className="text-gray-600 mb-6">
                Crea un grupo para empezar a hacer pactos.
              </p>
            </motion.div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {groups.map((group, index) => (
                <GroupCard
                  key={group._id}
                  group={group}
                  index={index}
                  onClick={() => navigate(`/group/${group._id}`)}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
};

export default GroupsPage;