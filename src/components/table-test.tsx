"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Plus,
  MoreVertical,
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  FileCheck,
  Calendar,
  Search,
  MapPin,
  Loader2,
  X,
  Check,
  ChevronsUpDown,
} from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type AppointmentState = "ASIGNADA" | "COMPLETADA" | "PENDIENTE" | "CANCELADA";

interface Client {
  id: number;
  fullName: string;
  fullSurname: string;
  identified: string;
}

interface AppointmentItem {
  id: number;
  appointmentDate: Date;
  ubicacion: string;
  appointmentState: AppointmentState;
  details: string | null;
  author: {
    id: number;
    fullName: string;
    fullSurname: string;
    identified: string;
  };
  employedAuthor: {
    id: number;
    name: string;
    identificacion: string;
    role: string;
  } | null;
}

interface StatusBadgeProps {
  status: AppointmentState;
}

// Utility function para clases condicionales
function cn(...classes: (string | undefined | null | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const config = {
    ASIGNADA: {
      icon: CheckCircle2,
      className: "bg-blue-100 text-blue-800 hover:bg-blue-100",
      label: "Asignada",
    },
    COMPLETADA: {
      icon: CheckCircle2,
      className: "bg-green-100 text-green-800 hover:bg-green-100",
      label: "Completada",
    },
    PENDIENTE: {
      icon: Clock,
      className: "bg-amber-100 text-amber-800 hover:bg-amber-100",
      label: "Pendiente",
    },
    CANCELADA: {
      icon: AlertCircle,
      className: "bg-red-100 text-red-800 hover:bg-red-100",
      label: "Cancelada",
    },
  };

  const { icon: Icon, className, label } = config[status];

  return (
    <Badge variant="secondary" className={`gap-1.5 ${className}`}>
      <Icon className="h-3.5 w-3.5 flex-shrink-0" />
      {label}
    </Badge>
  );
};

interface TableRowProps {
  item: AppointmentItem;
  isSelected: boolean;
  onToggleSelect: (id: number) => void;
  onEdit: (item: AppointmentItem) => void;
  onCancel: (id: number) => void;
  onComplete: (id: number) => void;
  onDelete: (id: number) => void;
}

const TableRow: React.FC<TableRowProps> = ({
  item,
  isSelected,
  onToggleSelect,
  onEdit,
  onCancel,
  onComplete,
  onDelete,
}) => {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <tr
      className={`border-b border-gray-200 transition-colors hover:bg-gray-50 ${isSelected ? "bg-blue-50" : ""}`}
    >
      <td className="px-4 py-3">
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => onToggleSelect(item.id)}
          aria-label={`Select ${item.author.fullName}`}
        />
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-col">
          <span className="text-sm font-medium text-gray-900">
            {item.author.fullName} {item.author.fullSurname}
          </span>
          <span className="text-xs text-gray-500">
            ID: {item.author.identified}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-gray-400" />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-900">
              {formatDate(item.appointmentDate)}
            </span>
            <span className="text-xs text-gray-500">
              {formatTime(item.appointmentDate)}
            </span>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-gray-400" />
          <span className="text-sm text-gray-600">{item.ubicacion}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={item.appointmentState} />
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-col">
          {item.employedAuthor ? (
            <>
              <span className="text-sm font-medium text-gray-900">
                {item.employedAuthor.name}
              </span>
              <span className="text-xs text-gray-500">
                {item.employedAuthor.role}
              </span>
            </>
          ) : (
            <span className="text-xs text-gray-400">Sin asignar</span>
          )}
        </div>
      </td>
      <td className="px-4 py-3">
        <span className="text-sm text-gray-600 line-clamp-2">
          {item.details || "Sin detalles"}
        </span>
      </td>
      <td className="px-4 py-3 text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(item)}>
              Ver/Editar Detalles
            </DropdownMenuItem>
            {item.appointmentState !== "COMPLETADA" &&
              item.appointmentState !== "CANCELADA" && (
                <DropdownMenuItem onClick={() => onComplete(item.id)}>
                  Marcar como Completada
                </DropdownMenuItem>
              )}
            {item.appointmentState !== "CANCELADA" &&
              item.appointmentState !== "COMPLETADA" && (
                <DropdownMenuItem onClick={() => onCancel(item.id)}>
                  Cancelar Cita
                </DropdownMenuItem>
              )}
            <DropdownMenuItem
              onClick={() => onDelete(item.id)}
              className="text-red-600 focus:text-red-600"
            >
              Eliminar Cita
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  );
};

const AppointmentsTable: React.FC = () => {
  const [data, setData] = useState<AppointmentItem[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingClients, setLoadingClients] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterLocation, setFilterLocation] = useState<string>("all");

  // Estados para el diálogo de edición
  const [editDialog, setEditDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<AppointmentItem | null>(null);
  const [editFormData, setEditFormData] = useState({
    ubicacion: "",
    details: "",
    appointmentState: "" as AppointmentState,
    employedId: "",
    appointmentDate: "",
    appointmentTime: "",
  });
  const [saving, setSaving] = useState(false);

  // Estados para el diálogo de creación
  const [createDialog, setCreateDialog] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    clientId: "",
    clientName: "",
    employedId: "",
    appointmentDate: "",
    appointmentTime: "",
    ubicacion: "",
    details: "",
  });
  const [creating, setCreating] = useState(false);
  const [openClientCombobox, setOpenClientCombobox] = useState(false);

  // Estado para confirmación de eliminación
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Cargar datos iniciales
  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await fetch("/backend/api/protected/appointment");

      if (!response.ok) {
        throw new Error("Error al cargar las citas");
      }

      const appointments = await response.json();
      setData(appointments);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      alert("Error al cargar las citas");
    } finally {
      setLoading(false);
    }
  };

  // Función para cargar clientes - CORREGIDA
  const fetchClients = async () => {
    try {
      setLoadingClients(true);
      const response = await fetch("/backend/api/protected/clientPage");

      if (!response.ok) {
        throw new Error("Error al cargar los clientes");
      }

      const clientsData = await response.json();
      setClients(clientsData);
    } catch (error) {
      console.error("Error fetching clients:", error);
      alert("Error al cargar la lista de clientes");
    } finally {
      setLoadingClients(false);
    }
  };

  // Efecto para cargar clientes cuando se abre el diálogo de creación
  useEffect(() => {
    if (createDialog) {
      fetchClients();
    }
  }, [createDialog]);

  // Función para filtrar clientes localmente basado en la búsqueda
  const filterClients = (searchQuery: string) => {
    if (!searchQuery) return clients;

    return clients.filter(
      (client) =>
        client.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.fullSurname.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.identified.includes(searchQuery),
    );
  };

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesSearch =
        searchTerm === "" ||
        item.author.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.author.fullSurname
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        item.author.identified.includes(searchTerm) ||
        item.ubicacion.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus =
        filterStatus === "all" || item.appointmentState === filterStatus;
      const matchesLocation =
        filterLocation === "all" || item.ubicacion === filterLocation;
      return matchesSearch && matchesStatus && matchesLocation;
    });
  }, [data, searchTerm, filterStatus, filterLocation]);

  const locations = useMemo(
    () => [...new Set(data.map((item) => item.ubicacion))],
    [data],
  );

  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage,
  );

  const handleEdit = (item: AppointmentItem) => {
    setEditingItem(item);

    const date = new Date(item.appointmentDate);
    const dateStr = date.toISOString().split("T")[0];
    const timeStr = date.toTimeString().slice(0, 5);

    setEditFormData({
      ubicacion: item.ubicacion,
      details: item.details || "",
      appointmentState: item.appointmentState,
      employedId: item.employedAuthor?.id.toString() || "",
      appointmentDate: dateStr,
      appointmentTime: timeStr,
    });
    setEditDialog(true);
  };

  const handleSaveEdit = async () => {
    if (!editingItem) return;

    try {
      setSaving(true);

      const updateData: any = {
        ubicacion: editFormData.ubicacion,
        details: editFormData.details,
        appointmentState: editFormData.appointmentState,
      };

      if (editFormData.employedId) {
        updateData.employedId = parseInt(editFormData.employedId);
      }

      if (editFormData.appointmentDate || editFormData.appointmentTime) {
        updateData.time = {
          appointmentDate: editFormData.appointmentDate || null,
          appointmentTime: editFormData.appointmentTime || null,
        };
      }

      const response = await fetch(
        `/backend/api/protected/appointment/${editingItem.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updateData),
        },
      );

      if (!response.ok) {
        throw new Error("Error al actualizar la cita");
      }

      await fetchAppointments();
      setEditDialog(false);
      setEditingItem(null);
    } catch (error) {
      console.error("Error updating appointment:", error);
      alert("Error al actualizar la cita");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateAppointment = async () => {
    if (
      !createFormData.clientId ||
      !createFormData.appointmentDate ||
      !createFormData.appointmentTime ||
      !createFormData.ubicacion
    ) {
      alert("Por favor completa todos los campos obligatorios");
      return;
    }

    try {
      setCreating(true);

      const dateTimeStr = `${createFormData.appointmentDate}T${createFormData.appointmentTime}:00`;
      const appointmentDate = new Date(dateTimeStr);

      const newAppointment = {
        clientId: parseInt(createFormData.clientId),
        employedId: createFormData.employedId
          ? parseInt(createFormData.employedId)
          : undefined,
        appointmentDate: appointmentDate.toISOString(),
        ubicacion: createFormData.ubicacion,
        details: createFormData.details || undefined,
      };

      const response = await fetch("/backend/api/protected/appointment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newAppointment),
      });

      if (!response.ok) {
        throw new Error("Error al crear la cita");
      }

      await fetchAppointments();
      setCreateDialog(false);
      setCreateFormData({
        clientId: "",
        clientName: "",
        employedId: "",
        appointmentDate: "",
        appointmentTime: "",
        ubicacion: "",
        details: "",
      });
    } catch (error) {
      console.error("Error creating appointment:", error);
      alert("Error al crear la cita");
    } finally {
      setCreating(false);
    }
  };

  const handleCancel = async (id: number) => {
    try {
      const response = await fetch(`/backend/api/protected/appointment/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          appointmentState: "CANCELADA",
        }),
      });

      if (!response.ok) {
        throw new Error("Error al cancelar la cita");
      }

      await fetchAppointments();
    } catch (error) {
      console.error("Error canceling appointment:", error);
      alert("Error al cancelar la cita");
    }
  };

  const handleComplete = async (id: number) => {
    try {
      const response = await fetch(`/backend/api/protected/appointment/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          appointmentState: "COMPLETADA",
        }),
      });

      if (!response.ok) {
        throw new Error("Error al completar la cita");
      }

      await fetchAppointments();
    } catch (error) {
      console.error("Error completing appointment:", error);
      alert("Error al completar la cita");
    }
  };

  const handleDeleteClick = (id: number) => {
    setDeletingId(id);
    setDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;

    try {
      setDeleting(true);
      const response = await fetch(
        `/backend/api/protected/appointment/${deletingId}`,
        {
          method: "DELETE",
        },
      );

      if (!response.ok) {
        throw new Error("Error al eliminar la cita");
      }

      await fetchAppointments();
      setDeleteDialog(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting appointment:", error);
      alert("Error al eliminar la cita");
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleSelectAll = () => {
    if (selected.size === paginatedData.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(paginatedData.map((item) => item.id)));
    }
  };

  const handleToggleSelect = (id: number) => {
    const newSet = new Set(selected);
    newSet.has(id) ? newSet.delete(id) : newSet.add(id);
    setSelected(newSet);
  };

  const handlePageChange = (page: number) =>
    setCurrentPage(Math.max(0, Math.min(totalPages - 1, page)));

  const stats = useMemo(() => {
    return {
      asignadas: data.filter((item) => item.appointmentState === "ASIGNADA")
        .length,
      pendientes: data.filter((item) => item.appointmentState === "PENDIENTE")
        .length,
      completadas: data.filter((item) => item.appointmentState === "COMPLETADA")
        .length,
      canceladas: data.filter((item) => item.appointmentState === "CANCELADA")
        .length,
    };
  }, [data]);

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-gray-600">Cargando citas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-white p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">
              Gestión de Citas
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Administra las citas de tus clientes
            </p>
          </div>
          <div className="flex gap-2">
            <Button className="gap-1" onClick={() => setCreateDialog(true)}>
              <Plus className="h-4 w-4" />
              Nueva Cita
            </Button>
            <Button variant="outline" className="gap-1">
              <FileCheck className="h-4 w-4" />
              Export PDF
            </Button>
            <Button variant="outline" className="gap-1">
              <FileText className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Asignadas</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {stats.asignadas}
                  </p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pendientes</p>
                  <p className="text-2xl font-bold text-amber-600">
                    {stats.pendientes}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-amber-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Completadas</p>
                  <p className="text-2xl font-bold text-green-600">
                    {stats.completadas}
                  </p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Canceladas</p>
                  <p className="text-2xl font-bold text-red-600">
                    {stats.canceladas}
                  </p>
                </div>
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-2">
                  Buscar
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Buscar por cliente, ID o ubicación..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(0);
                    }}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="w-full sm:w-48">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-2">
                  Estado
                </label>
                <Select
                  value={filterStatus}
                  onValueChange={(value) => {
                    setFilterStatus(value);
                    setCurrentPage(0);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todos los estados" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los estados</SelectItem>
                    <SelectItem value="ASIGNADA">Asignada</SelectItem>
                    <SelectItem value="PENDIENTE">Pendiente</SelectItem>
                    <SelectItem value="COMPLETADA">Completada</SelectItem>
                    <SelectItem value="CANCELADA">Cancelada</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full sm:w-48">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-2">
                  Ubicación
                </label>
                <Select
                  value={filterLocation}
                  onValueChange={(value) => {
                    setFilterLocation(value);
                    setCurrentPage(0);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todas las ubicaciones" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las ubicaciones</SelectItem>
                    {locations.map((location) => (
                      <SelectItem key={location} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full sm:w-auto">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-2 opacity-0">
                  Limpiar
                </label>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("");
                    setFilterStatus("all");
                    setFilterLocation("all");
                    setCurrentPage(0);
                  }}
                  className="w-full sm:w-auto"
                >
                  Limpiar Filtros
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="overflow-hidden rounded-lg border">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="w-12 px-4 py-3">
                  <Checkbox
                    checked={
                      selected.size === paginatedData.length &&
                      paginatedData.length > 0
                    }
                    onCheckedChange={handleToggleSelectAll}
                    aria-label="Select all items"
                  />
                </th>
                <th className="px-4 py-3 text-left">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                    Cliente
                  </span>
                </th>
                <th className="px-4 py-3 text-left">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                    Fecha y Hora
                  </span>
                </th>
                <th className="px-4 py-3 text-left">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                    Ubicación
                  </span>
                </th>
                <th className="px-4 py-3 text-left">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                    Estado
                  </span>
                </th>
                <th className="px-4 py-3 text-left">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                    Empleado Asignado
                  </span>
                </th>
                <th className="px-4 py-3 text-left">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                    Detalles
                  </span>
                </th>
                <th className="px-4 py-3 text-right">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                    Acciones
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((item) => (
                <TableRow
                  key={item.id}
                  item={item}
                  isSelected={selected.has(item.id)}
                  onToggleSelect={handleToggleSelect}
                  onEdit={handleEdit}
                  onCancel={handleCancel}
                  onComplete={handleComplete}
                  onDelete={handleDeleteClick}
                />
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <span className="text-sm text-gray-600">
            {selected.size} de {filteredData.length} seleccionados
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(0)}
              disabled={currentPage === 0}
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-2 text-sm font-medium text-gray-700">
              {currentPage + 1} de {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(totalPages - 1)}
              disabled={currentPage === totalPages - 1}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Diálogo de Creación */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Nueva Cita</DialogTitle>
            <DialogDescription>
              Crea una nueva cita para un cliente
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {/* Combobox para seleccionar cliente */}
            <div className="grid gap-2">
              <Label htmlFor="create-client">
                Cliente <span className="text-red-500">*</span>
              </Label>
              <Popover
                open={openClientCombobox}
                onOpenChange={setOpenClientCombobox}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openClientCombobox}
                    className="w-full justify-between"
                  >
                    {createFormData.clientName || "Seleccionar cliente..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="Buscar cliente por nombre o ID..." />
                    <CommandEmpty>
                      {loadingClients
                        ? "Cargando clientes..."
                        : "No se encontraron clientes."}
                    </CommandEmpty>
                    <CommandGroup className="max-h-64 overflow-auto">
                      {filterClients("").map((client) => (
                        <CommandItem
                          key={client.id}
                          value={`${client.fullName} ${client.fullSurname} - ${client.identified}`}
                          onSelect={() => {
                            setCreateFormData({
                              ...createFormData,
                              clientId: client.id.toString(),
                              clientName: `${client.fullName} ${client.fullSurname} (ID: ${client.identified})`,
                            });
                            setOpenClientCombobox(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              createFormData.clientId === client.id.toString()
                                ? "opacity-100"
                                : "opacity-0",
                            )}
                          />
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {client.fullName} {client.fullSurname}
                            </span>
                            <span className="text-xs text-gray-500">
                              ID: {client.identified}
                            </span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
              {createFormData.clientId && (
                <div className="flex items-center gap-2 text-xs text-green-600 mt-1">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>
                    Cliente seleccionado: ID {createFormData.clientId}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="create-employedId">
                  ID del Empleado (opcional)
                </Label>
                <Input
                  id="create-employedId"
                  type="number"
                  placeholder="Ej: 1"
                  value={createFormData.employedId}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      employedId: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="create-date">
                  Fecha <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="create-date"
                  type="date"
                  value={createFormData.appointmentDate}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      appointmentDate: e.target.value,
                    })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="create-time">
                  Hora <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="create-time"
                  type="time"
                  value={createFormData.appointmentTime}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      appointmentTime: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="create-ubicacion">
                Ubicación <span className="text-red-500">*</span>
              </Label>
              <Input
                id="create-ubicacion"
                placeholder="Ej: Taller Central - Zona A"
                value={createFormData.ubicacion}
                onChange={(e) =>
                  setCreateFormData({
                    ...createFormData,
                    ubicacion: e.target.value,
                  })
                }
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="create-details">Detalles (opcional)</Label>
              <Textarea
                id="create-details"
                placeholder="Describe el servicio o trabajo a realizar..."
                value={createFormData.details}
                onChange={(e) =>
                  setCreateFormData({
                    ...createFormData,
                    details: e.target.value,
                  })
                }
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setCreateDialog(false);
                setCreateFormData({
                  clientId: "",
                  clientName: "",
                  employedId: "",
                  appointmentDate: "",
                  appointmentTime: "",
                  ubicacion: "",
                  details: "",
                });
              }}
              disabled={creating}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCreateAppointment}
              disabled={creating || !createFormData.clientId}
            >
              {creating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creando...
                </>
              ) : (
                "Crear Cita"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo de Edición */}
      <Dialog open={editDialog} onOpenChange={setEditDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Editar Cita</DialogTitle>
            <DialogDescription>
              Modifica los detalles de la cita seleccionada
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-date">Fecha</Label>
                <Input
                  id="edit-date"
                  type="date"
                  value={editFormData.appointmentDate}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      appointmentDate: e.target.value,
                    })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-time">Hora</Label>
                <Input
                  id="edit-time"
                  type="time"
                  value={editFormData.appointmentTime}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      appointmentTime: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-ubicacion">Ubicación</Label>
              <Input
                id="edit-ubicacion"
                value={editFormData.ubicacion}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    ubicacion: e.target.value,
                  })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-estado">Estado</Label>
                <Select
                  value={editFormData.appointmentState}
                  onValueChange={(value: AppointmentState) =>
                    setEditFormData({
                      ...editFormData,
                      appointmentState: value,
                    })
                  }
                >
                  <SelectTrigger id="edit-estado">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ASIGNADA">Asignada</SelectItem>
                    <SelectItem value="PENDIENTE">Pendiente</SelectItem>
                    <SelectItem value="COMPLETADA">Completada</SelectItem>
                    <SelectItem value="CANCELADA">Cancelada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-employedId">ID del Empleado</Label>
                <Input
                  id="edit-employedId"
                  type="number"
                  placeholder="ID del empleado"
                  value={editFormData.employedId}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      employedId: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-details">Detalles</Label>
              <Textarea
                id="edit-details"
                value={editFormData.details}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, details: e.target.value })
                }
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialog(false)}
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button onClick={handleSaveEdit} disabled={saving}>
              {saving ? (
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

      {/* Diálogo de Confirmación de Eliminación */}
      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar cita?</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer. La cita será eliminada
              permanentemente del sistema.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialog(false)}
              disabled={deleting}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Eliminando...
                </>
              ) : (
                "Eliminar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AppointmentsTable;
