"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MoreVertical, Loader2 } from "lucide-react";
import { toast } from "sonner";

type TypeAccount = "MECANICO" | "ADMINISTRADOR";

type Session = {
  id: number;
  name: string;
  identificacion: string;
  email: string;
  role: TypeAccount;
  createdAt: string;
};

type NewMemberInput = {
  name: string;
  identificacion: string;
  email: string;
  role: TypeAccount;
  password: string;
};

const RoleBadge = ({ role }: { role: TypeAccount }) => {
  const config = {
    ADMINISTRADOR: "bg-blue-100 text-blue-800 hover:bg-blue-100",
    MECANICO: "bg-purple-100 text-purple-800 hover:bg-purple-100",
  };
  const label = role === "ADMINISTRADOR" ? "Administrador" : "Mecánico";
  return (
    <Badge variant="secondary" className={config[role]}>
      {label}
    </Badge>
  );
};

export default function TeamMembers() {
  const [members, setMembers] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estados que faltaban
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editMember, setEditMember] = useState<Session | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [newMember, setNewMember] = useState<NewMemberInput>({
    name: "",
    identificacion: "",
    email: "",
    role: "MECANICO",
    password: "",
  });

  // Cargar miembros del equipo
  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/backend/api/protected/user");
      if (!response.ok) throw new Error("Error al cargar miembros");
      const data = await response.json();
      setMembers(data);
    } catch (error) {
      console.error(error);
      toast.error("No se pudieron cargar los miembros del equipo");
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    try {
      // Intentar múltiples formatos
      let date: Date;

      if (dateString.includes("T")) {
        // Ya tiene formato ISO
        date = new Date(dateString);
      } else if (dateString.includes(" ")) {
        // Formato "YYYY-MM-DD HH:mm:ss"
        const fixed = dateString.replace(" ", "T");
        date = new Date(fixed);
      } else {
        // Otro formato
        date = new Date(dateString);
      }

      if (isNaN(date.getTime())) return "Fecha inválida";

      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return "Justo ahora";
      if (diffMins < 60) return `${diffMins} min ago`;
      if (diffHours < 24) return `${diffHours} hours ago`;
      if (diffDays === 1) return "1 day ago";
      if (diffDays < 7) return `${diffDays} days ago`;

      return date.toLocaleDateString();
    } catch (error) {
      console.error("Error formateando fecha:", error);
      return "Fecha inválida";
    }
  };

  const handleAddMember = async () => {
    try {
      setIsSubmitting(true);

      const response = await fetch("/backend/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMember),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Error al crear miembro");
      }

      const createdMember = await response.json();

      setMembers([...members, createdMember]);
      setIsAddDialogOpen(false);
      setNewMember({
        name: "",
        identificacion: "",
        email: "",
        role: "MECANICO",
        password: "",
      });

      toast.success(`${createdMember.name} ha sido agregado exitosamente`);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo agregar el miembro",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMember = async (id: number) => {
    if (!confirm("¿Estás seguro de eliminar este miembro?")) return;

    try {
      const response = await fetch(`/backend/api/protected/user/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Error al eliminar miembro");

      setMembers(members.filter((m) => m.id !== id));

      toast.success("El miembro ha sido eliminado exitosamente");
    } catch (error) {
      console.error(error);
      toast.error("No se pudo eliminar el miembro");
    }
  };

  const handleEditMember = (id: number) => {
    const member = members.find((m) => m.id === id);
    if (!member) return;

    setEditMember(member);
    setIsEditDialogOpen(true);
  };

  const handleUpdateMember = async () => {
    if (!editMember) return;

    try {
      setIsEditing(true);

      const response = await fetch(
        `/backend/api/protected/user/${editMember.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: editMember.name,
            identificacion: editMember.identificacion,
            email: editMember.email,
            role: editMember.role,
          }),
        },
      );

      if (!response.ok) throw new Error("Error al actualizar");

      const updated = await response.json();

      setMembers(members.map((m) => (m.id === updated.id ? updated : m)));

      setIsEditDialogOpen(false);
      setEditMember(null);
      toast.success("Miembro actualizado correctamente");
    } catch (error) {
      console.error(error);
      toast.error("No se pudo actualizar el miembro");
    } finally {
      setIsEditing(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Members</h1>
          <p className="text-sm text-gray-500 mt-1">
            {members.length} {members.length === 1 ? "miembro" : "miembros"}
          </p>
        </div>
        <Button
          onClick={() => setIsAddDialogOpen(true)}
          className="bg-gray-900 text-white hover:bg-gray-800"
        >
          Add Member
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        {members.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No hay miembros en el equipo. Agrega el primero.
          </div>
        ) : (
          members.map((member, index) => (
            <div
              key={member.id}
              className={`flex items-center justify-between p-4 hover:bg-gray-50 transition-colors ${
                index !== members.length - 1 ? "border-b border-gray-200" : ""
              }`}
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <Avatar className="h-12 w-12 flex-shrink-0">
                  <AvatarImage
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.name}`}
                    alt={member.name}
                  />
                  <AvatarFallback className="bg-gray-200 text-gray-700">
                    {getInitials(member.name)}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 truncate">
                    {member.name}
                  </div>
                  <div className="text-sm text-gray-500 truncate">
                    {member.email}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    ID: {member.identificacion}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                <RoleBadge role={member.role} />

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-gray-500 hover:text-gray-900"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => handleEditMember(member.id)}
                    >
                      Editar
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDeleteMember(member.id)}
                      className="text-red-600 focus:text-red-600"
                    >
                      Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Dialog para editar miembro */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900">Editar Miembro</DialogTitle>
          </DialogHeader>

          {editMember && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label className="text-gray-700">Nombre Completo</Label>
                <Input
                  value={editMember.name}
                  onChange={(e) =>
                    setEditMember({ ...editMember, name: e.target.value })
                  }
                  className="bg-white border-gray-300"
                  disabled={isEditing}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700">Identificación</Label>
                <Input
                  value={editMember.identificacion}
                  onChange={(e) =>
                    setEditMember({
                      ...editMember,
                      identificacion: e.target.value,
                    })
                  }
                  className="bg-white border-gray-300"
                  disabled={isEditing}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700">Email</Label>
                <Input
                  type="email"
                  value={editMember.email}
                  onChange={(e) =>
                    setEditMember({ ...editMember, email: e.target.value })
                  }
                  className="bg-white border-gray-300"
                  disabled={isEditing}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700">Rol</Label>
                <Select
                  value={editMember.role}
                  onValueChange={(v: TypeAccount) =>
                    setEditMember({ ...editMember, role: v })
                  }
                  disabled={isEditing}
                >
                  <SelectTrigger className="bg-white border-gray-300">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MECANICO">Mecánico</SelectItem>
                    <SelectItem value="ADMINISTRADOR">Administrador</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              className="border-gray-300 hover:bg-gray-100"
              disabled={isEditing}
            >
              Cancelar
            </Button>

            <Button
              onClick={handleUpdateMember}
              className="bg-gray-900 text-white hover:bg-gray-800"
              disabled={isEditing}
            >
              {isEditing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar Cambios"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog para agregar miembro */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900">
              Agregar Nuevo Miembro
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-700">
                Nombre Completo
              </Label>
              <Input
                id="name"
                value={newMember.name}
                onChange={(e) =>
                  setNewMember({ ...newMember, name: e.target.value })
                }
                className="bg-white border-gray-300"
                placeholder="Juan Pérez"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="identificacion" className="text-gray-700">
                Identificación
              </Label>
              <Input
                id="identificacion"
                value={newMember.identificacion}
                onChange={(e) =>
                  setNewMember({ ...newMember, identificacion: e.target.value })
                }
                className="bg-white border-gray-300"
                placeholder="1234567890"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-700">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={newMember.email}
                onChange={(e) =>
                  setNewMember({ ...newMember, email: e.target.value })
                }
                className="bg-white border-gray-300"
                placeholder="juan@example.com"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-700">
                Contraseña
              </Label>
              <Input
                id="password"
                type="password"
                value={newMember.password}
                onChange={(e) =>
                  setNewMember({ ...newMember, password: e.target.value })
                }
                className="bg-white border-gray-300"
                placeholder="••••••••"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role" className="text-gray-700">
                Rol
              </Label>
              <Select
                value={newMember.role}
                onValueChange={(value: TypeAccount) =>
                  setNewMember({ ...newMember, role: value })
                }
                disabled={isSubmitting}
              >
                <SelectTrigger className="bg-white border-gray-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MECANICO">Mecánico</SelectItem>
                  <SelectItem value="ADMINISTRADOR">Administrador</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAddDialogOpen(false)}
              className="border-gray-300 hover:bg-gray-100"
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleAddMember}
              className="bg-gray-900 text-white hover:bg-gray-800"
              disabled={
                !newMember.name ||
                !newMember.email ||
                !newMember.identificacion ||
                !newMember.password ||
                isSubmitting
              }
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Agregando...
                </>
              ) : (
                "Agregar Miembro"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
