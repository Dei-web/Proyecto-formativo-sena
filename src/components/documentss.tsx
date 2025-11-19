"use client";
import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Eye,
  Calendar,
  MapPin,
  User,
  Clock,
  Loader2,
  ChevronsUpDown,
  Check,
  FileText,
  Settings,
} from "lucide-react";

// Tipos
interface ChecklistItem {
  id?: number;
  label: string;
  category: string;
  checked: boolean;
  condition?: string;
  notes?: string;
  checklistId?: number;
}

interface Appointment {
  id: number;
  appointmentDate: Date;
  ubicacion: string;
  appointmentState: string;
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

interface VehicleChecklist {
  id?: number;
  checkType: string;
  fuelLevel: number;
  mileage: string;
  generalNotes: string;
  technicianName: string;
  appointmentId: number;
  completedAt?: Date;
  items?: ChecklistItem[];
  appointment?: Appointment;
}

// Constantes
const ITEM_CATEGORIES = [
  "Exterior",
  "Interior",
  "Motor",
  "Frenos",
  "Suspensión",
  "Eléctrico",
  "Neumáticos",
  "Fluidos",
  "Seguridad",
];

const CONDITIONS = [
  "Excelente",
  "Bueno",
  "Regular",
  "Malo",
  "Requiere Atención",
];

const CHECK_TYPES = [
  "Revisión Pre-Entrega",
  "Inspección General",
  "Revisión Post-Reparación",
  "Mantenimiento Preventivo",
  "Diagnóstico",
  "Revisión Técnica",
];

// Utility function
function cn(...classes: (string | undefined | null | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

const VehicleChecklistManager: React.FC = () => {
  // Estados principales
  const [activeTab, setActiveTab] = useState("create");
  const [checklists, setChecklists] = useState<VehicleChecklist[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedChecklist, setSelectedChecklist] =
    useState<VehicleChecklist | null>(null);

  // Estados de carga
  const [loading, setLoading] = useState(false);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form state para nuevo checklist
  const [formData, setFormData] = useState<VehicleChecklist>({
    checkType: "",
    fuelLevel: 50,
    mileage: "",
    generalNotes: "",
    technicianName: "",
    appointmentId: 0,
  });

  // Estados para items del checklist
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [newItem, setNewItem] = useState<ChecklistItem>({
    label: "",
    category: "",
    checked: false,
    condition: "",
    notes: "",
  });

  // Estados para Combobox de citas
  const [openAppointmentCombobox, setOpenAppointmentCombobox] = useState(false);
  const [appointmentSearchTerm, setAppointmentSearchTerm] = useState("");

  // Estados para diálogo de eliminación
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Cargar datos iniciales
  useEffect(() => {
    loadChecklists();
  }, []);

  // Cargar citas cuando se abre el tab de creación
  useEffect(() => {
    if (activeTab === "create" && appointments.length === 0) {
      fetchAppointments();
    }
  }, [activeTab]);

  const fetchAppointments = async () => {
    try {
      setLoadingAppointments(true);
      const response = await fetch("/backend/api/protected/appointment");

      if (!response.ok) {
        throw new Error("Error al cargar las citas");
      }

      const data = await response.json();
      // Filtrar solo citas asignadas o pendientes
      const availableAppointments = data.filter(
        (apt: Appointment) =>
          apt.appointmentState === "ASIGNADA" ||
          apt.appointmentState === "PENDIENTE",
      );
      setAppointments(availableAppointments);
    } catch (err) {
      console.error("Error fetching appointments:", err);
      setError("Error al cargar las citas disponibles");
    } finally {
      setLoadingAppointments(false);
    }
  };

  const loadChecklists = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        "/backend/api/protected/checklist/vehicleCheck",
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        },
      );

      if (!response.ok) throw new Error("Error al cargar checklists");

      const data = await response.json();
      setChecklists(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  // Filtrar citas para el combobox
  const filteredAppointments = useMemo(() => {
    if (!appointmentSearchTerm) return appointments;

    return appointments.filter((apt) => {
      const searchLower = appointmentSearchTerm.toLowerCase();
      return (
        apt.id.toString().includes(searchLower) ||
        apt.author.fullName.toLowerCase().includes(searchLower) ||
        apt.author.fullSurname.toLowerCase().includes(searchLower) ||
        apt.author.identified.includes(searchLower) ||
        apt.ubicacion.toLowerCase().includes(searchLower)
      );
    });
  }, [appointments, appointmentSearchTerm]);

  const handleCreateChecklist = async () => {
    try {
      setLoading(true);
      setError(null);

      // Validaciones
      if (!formData.checkType || !formData.mileage || !formData.appointmentId) {
        setError("Por favor complete todos los campos obligatorios");
        return;
      }

      // Obtener el nombre del técnico de la cita seleccionada
      const technicianName =
        selectedAppointment?.employedAuthor?.name || "Sin asignar";

      // Crear checklist
      const checklistResponse = await fetch(
        "/backend/api/protected/checklist/vehicleCheck",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...formData,
            technicianName,
          }),
        },
      );

      if (!checklistResponse.ok) throw new Error("Error al crear checklist");

      const createdChecklist = await checklistResponse.json();

      // Crear items asociados
      if (items.length > 0) {
        for (const item of items) {
          await fetch("/backend/api/protected/checklist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...item,
              checklistId: createdChecklist.id,
            }),
          });
        }
      }

      setSuccess("Checklist creado exitosamente");
      resetForm();
      loadChecklists();
      setActiveTab("list");

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear checklist");
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    if (!newItem.label || !newItem.category) {
      setError("El item debe tener un nombre y categoría");
      return;
    }

    setItems([...items, { ...newItem, id: Date.now() }]);
    setNewItem({
      label: "",
      category: "",
      checked: false,
      condition: "",
      notes: "",
    });
    setError(null);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleViewChecklist = async (id: number) => {
    try {
      setLoading(true);
      const response = await fetch(
        `/backend/api/protected/checklist/vehicleCheck/${id}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        },
      );

      if (!response.ok) throw new Error("Error al cargar checklist");

      const data = await response.json();
      setSelectedChecklist(data);
      setActiveTab("view");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al cargar checklist",
      );
    } finally {
      setLoading(false);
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
        `/backend/api/protected/checklist/vehicleCheck/${deletingId}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        },
      );

      if (!response.ok) throw new Error("Error al eliminar checklist");

      setSuccess("Checklist eliminado exitosamente");
      loadChecklists();
      setDeleteDialog(false);
      setDeletingId(null);

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al eliminar checklist",
      );
    } finally {
      setDeleting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      checkType: "",
      fuelLevel: 50,
      mileage: "",
      generalNotes: "",
      technicianName: "",
      appointmentId: 0,
    });
    setItems([]);
    setAppointmentSearchTerm("");
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date: Date | string) => {
    return new Date(date).toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const selectedAppointment = appointments.find(
    (apt) => apt.id === formData.appointmentId,
  );

  return (
    <div className="w-full min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Gestión de Checklists de Vehículos
          </h1>
          <p className="text-gray-600 mt-1">
            Administra las inspecciones de vehículos
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-4 bg-green-50 border-green-200">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              {success}
            </AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="create" className="gap-2">
              <Plus className="h-4 w-4" />
              Crear Checklist
            </TabsTrigger>
            <TabsTrigger value="list" className="gap-2">
              <FileText className="h-4 w-4" />
              Lista de Checklists
            </TabsTrigger>
            <TabsTrigger value="view" className="gap-2">
              <Eye className="h-4 w-4" />
              Ver Detalle
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Crear Nuevo Checklist
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Información de la Cita */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Información de la Cita
                  </h3>

                  <div className="space-y-2">
                    <Label htmlFor="appointment">Seleccionar Cita *</Label>
                    <Popover
                      open={openAppointmentCombobox}
                      onOpenChange={setOpenAppointmentCombobox}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={openAppointmentCombobox}
                          className="w-full justify-between"
                        >
                          {formData.appointmentId ? (
                            <span className="flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              Cita #{formData.appointmentId} -{" "}
                              {selectedAppointment?.author.fullName}{" "}
                              {selectedAppointment?.author.fullSurname}
                            </span>
                          ) : (
                            <span className="text-gray-500">
                              Seleccionar una cita...
                            </span>
                          )}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput
                            placeholder="Buscar cita por cliente, ID o ubicación..."
                            value={appointmentSearchTerm}
                            onValueChange={setAppointmentSearchTerm}
                          />
                          <CommandEmpty>
                            {loadingAppointments
                              ? "Cargando citas..."
                              : "No se encontraron citas disponibles"}
                          </CommandEmpty>
                          <CommandGroup className="max-h-64 overflow-auto">
                            {filteredAppointments.map((apt) => (
                              <CommandItem
                                key={apt.id}
                                value={apt.id.toString()}
                                onSelect={() => {
                                  setFormData({
                                    ...formData,
                                    appointmentId: apt.id,
                                  });
                                  setOpenAppointmentCombobox(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.appointmentId === apt.id
                                      ? "opacity-100"
                                      : "opacity-0",
                                  )}
                                />
                                <div className="flex flex-col flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium">
                                      #{apt.id}
                                    </span>
                                    <span>
                                      {apt.author.fullName}{" "}
                                      {apt.author.fullSurname}
                                    </span>
                                    <Badge
                                      variant="secondary"
                                      className="text-xs"
                                    >
                                      {apt.appointmentState}
                                    </Badge>
                                  </div>
                                  <div className="flex items-center gap-3 text-xs text-gray-500">
                                    <span className="flex items-center gap-1">
                                      <Calendar className="h-3 w-3" />
                                      {formatDate(apt.appointmentDate)}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      {formatTime(apt.appointmentDate)}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <MapPin className="h-3 w-3" />
                                      {apt.ubicacion}
                                    </span>
                                  </div>
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  {/* Mostrar información de la cita seleccionada */}
                  {selectedAppointment && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">
                        Detalles de la Cita
                      </h4>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-blue-700 font-medium">
                            Cliente:
                          </span>
                          <p className="text-blue-900">
                            {selectedAppointment.author.fullName}{" "}
                            {selectedAppointment.author.fullSurname}
                          </p>
                          <p className="text-blue-600 text-xs">
                            ID: {selectedAppointment.author.identified}
                          </p>
                        </div>
                        <div>
                          <span className="text-blue-700 font-medium">
                            Ubicación:
                          </span>
                          <p className="text-blue-900">
                            {selectedAppointment.ubicacion}
                          </p>
                        </div>
                        {selectedAppointment.employedAuthor && (
                          <div>
                            <span className="text-blue-700 font-medium">
                              Técnico Asignado:
                            </span>
                            <p className="text-blue-900">
                              {selectedAppointment.employedAuthor.name}
                            </p>
                            <p className="text-blue-600 text-xs">
                              {selectedAppointment.employedAuthor.role}
                            </p>
                          </div>
                        )}
                        {selectedAppointment.details && (
                          <div className="col-span-2">
                            <span className="text-blue-700 font-medium">
                              Detalles:
                            </span>
                            <p className="text-blue-900">
                              {selectedAppointment.details}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Información del Checklist */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Información del Checklist
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="checkType">Tipo de Revisión *</Label>
                      <Select
                        value={formData.checkType}
                        onValueChange={(value) =>
                          setFormData({ ...formData, checkType: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione tipo de revisión" />
                        </SelectTrigger>
                        <SelectContent>
                          {CHECK_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="technicianName">
                        Técnico Responsable
                      </Label>
                      <Input
                        id="technicianName"
                        value={
                          selectedAppointment?.employedAuthor?.name ||
                          "Sin técnico asignado"
                        }
                        className="bg-gray-100"
                        readOnly
                        disabled
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {selectedAppointment?.employedAuthor
                          ? `${selectedAppointment.employedAuthor.role} - ID: ${selectedAppointment.employedAuthor.identificacion}`
                          : "Seleccione una cita con técnico asignado"}
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="mileage">Kilometraje *</Label>
                      <Input
                        id="mileage"
                        value={formData.mileage}
                        onChange={(e) =>
                          setFormData({ ...formData, mileage: e.target.value })
                        }
                        placeholder="Ej: 50000 km"
                      />
                    </div>

                    <div>
                      <Label htmlFor="fuelLevel">
                        Nivel de Combustible (%)
                      </Label>
                      <div className="flex items-center gap-3">
                        <Input
                          id="fuelLevel"
                          type="range"
                          min="0"
                          max="100"
                          value={formData.fuelLevel}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              fuelLevel: parseInt(e.target.value),
                            })
                          }
                          className="flex-1"
                        />
                        <span className="text-sm font-medium w-12 text-right">
                          {formData.fuelLevel}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="generalNotes">Notas Generales</Label>
                    <Textarea
                      id="generalNotes"
                      value={formData.generalNotes}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          generalNotes: e.target.value,
                        })
                      }
                      placeholder="Observaciones generales del vehículo"
                      rows={3}
                    />
                  </div>
                </div>

                {/* Items del Checklist */}
                <div className="border-t pt-6 space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Items del Checklist
                  </h3>

                  <div className="p-4 bg-gray-50 border rounded-lg space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="itemLabel">Nombre del Item</Label>
                        <Input
                          id="itemLabel"
                          value={newItem.label}
                          onChange={(e) =>
                            setNewItem({ ...newItem, label: e.target.value })
                          }
                          placeholder="Ej: Luces delanteras"
                        />
                      </div>

                      <div>
                        <Label htmlFor="itemCategory">Categoría</Label>
                        <Select
                          value={newItem.category}
                          onValueChange={(value) =>
                            setNewItem({ ...newItem, category: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccione categoría" />
                          </SelectTrigger>
                          <SelectContent>
                            {ITEM_CATEGORIES.map((cat) => (
                              <SelectItem key={cat} value={cat}>
                                {cat}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="itemCondition">Condición</Label>
                        <Select
                          value={newItem.condition}
                          onValueChange={(value) =>
                            setNewItem({ ...newItem, condition: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccione condición" />
                          </SelectTrigger>
                          <SelectContent>
                            {CONDITIONS.map((cond) => (
                              <SelectItem key={cond} value={cond}>
                                {cond}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-end">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="itemChecked"
                            checked={newItem.checked}
                            onCheckedChange={(checked) =>
                              setNewItem({ ...newItem, checked: !!checked })
                            }
                          />
                          <Label htmlFor="itemChecked">Verificado</Label>
                        </div>
                      </div>

                      <div className="col-span-2">
                        <Label htmlFor="itemNotes">Notas</Label>
                        <Input
                          id="itemNotes"
                          value={newItem.notes}
                          onChange={(e) =>
                            setNewItem({ ...newItem, notes: e.target.value })
                          }
                          placeholder="Observaciones del item"
                        />
                      </div>
                    </div>

                    <Button
                      onClick={handleAddItem}
                      className="w-full"
                      variant="outline"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Agregar Item
                    </Button>
                  </div>

                  {/* Lista de items agregados */}
                  {items.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-gray-900">
                          Items agregados
                        </h4>
                        <Badge variant="secondary">{items.length} items</Badge>
                      </div>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {items.map((item, index) => (
                          <div
                            key={index}
                            className="flex items-start justify-between p-3 bg-white border rounded-lg hover:border-gray-300 transition-colors"
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                {item.checked ? (
                                  <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                                ) : (
                                  <div className="h-4 w-4 rounded-full border-2 border-gray-300 flex-shrink-0" />
                                )}
                                <span className="font-medium text-gray-900">
                                  {item.label}
                                </span>
                                <Badge variant="outline" className="text-xs">
                                  {item.category}
                                </Badge>
                              </div>
                              <div className="ml-6 space-y-1">
                                {item.condition && (
                                  <p className="text-sm text-gray-600">
                                    <span className="font-medium">
                                      Condición:
                                    </span>{" "}
                                    {item.condition}
                                  </p>
                                )}
                                {item.notes && (
                                  <p className="text-sm text-gray-500 italic">
                                    {item.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveItem(index)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Botones de acción */}
                <div className="flex gap-3 pt-4 border-t">
                  <Button
                    onClick={handleCreateChecklist}
                    disabled={loading}
                    className="flex-1"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creando...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Crear Checklist
                      </>
                    )}
                  </Button>
                  <Button onClick={resetForm} variant="outline">
                    Limpiar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="list">
            <Card>
              <CardHeader>
                <CardTitle>Checklists Registrados</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
                    <p className="text-gray-600">Cargando checklists...</p>
                  </div>
                ) : checklists.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">
                      No hay checklists registrados
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      Crea tu primer checklist para comenzar
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {checklists.map((checklist) => (
                      <div
                        key={checklist.id}
                        className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-lg text-gray-900">
                                {checklist.checkType}
                              </h3>
                              <Badge variant="outline">
                                ID: {checklist.id}
                              </Badge>
                            </div>

                            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                              <div className="flex items-center gap-2 text-gray-600">
                                <User className="h-4 w-4 text-gray-400" />
                                <span>
                                  Técnico:{" "}
                                  <span className="font-medium text-gray-900">
                                    {checklist.technicianName}
                                  </span>
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-gray-600">
                                <Settings className="h-4 w-4 text-gray-400" />
                                <span>
                                  Kilometraje:{" "}
                                  <span className="font-medium text-gray-900">
                                    {checklist.mileage}
                                  </span>
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-gray-600">
                                <Clock className="h-4 w-4 text-gray-400" />
                                <span>
                                  Fecha:{" "}
                                  <span className="font-medium text-gray-900">
                                    {formatDate(
                                      checklist.completedAt || new Date(),
                                    )}
                                  </span>
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-gray-600">
                                <span>
                                  Combustible:{" "}
                                  <span className="font-medium text-gray-900">
                                    {checklist.fuelLevel}%
                                  </span>
                                </span>
                              </div>
                            </div>

                            {checklist.appointment && (
                              <div className="pt-2 border-t mt-2">
                                <p className="text-sm text-gray-600">
                                  Cliente:{" "}
                                  <span className="font-medium text-gray-900">
                                    {checklist.appointment.author.fullName}{" "}
                                    {checklist.appointment.author.fullSurname}
                                  </span>
                                </p>
                                <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                  <MapPin className="h-3 w-3" />
                                  {checklist.appointment.ubicacion}
                                </div>
                              </div>
                            )}

                            {checklist.items && checklist.items.length > 0 && (
                              <div className="flex items-center gap-2 text-sm">
                                <Badge variant="secondary" className="gap-1">
                                  <CheckCircle2 className="h-3 w-3" />
                                  {
                                    checklist.items.filter((i) => i.checked)
                                      .length
                                  }{" "}
                                  / {checklist.items.length} items verificados
                                </Badge>
                              </div>
                            )}
                          </div>

                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewChecklist(checklist.id!)}
                              className="gap-2"
                            >
                              <Eye className="h-4 w-4" />
                              Ver
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteClick(checklist.id!)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="view">
            <Card>
              <CardHeader>
                <CardTitle>Detalle del Checklist</CardTitle>
              </CardHeader>
              <CardContent>
                {!selectedChecklist ? (
                  <div className="text-center py-12">
                    <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">
                      Seleccione un checklist de la lista
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      Haga clic en "Ver" para ver los detalles completos
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Encabezado del checklist */}
                    <div className="flex items-start justify-between pb-4 border-b">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                          {selectedChecklist.checkType}
                        </h2>
                        <p className="text-gray-600 mt-1">
                          Checklist ID: #{selectedChecklist.id}
                        </p>
                      </div>
                      <Badge variant="outline" className="gap-2">
                        <Clock className="h-4 w-4" />
                        {formatDate(
                          selectedChecklist.completedAt || new Date(),
                        )}{" "}
                        -{" "}
                        {formatTime(
                          selectedChecklist.completedAt || new Date(),
                        )}
                      </Badge>
                    </div>

                    {/* Información de la cita */}
                    {selectedChecklist.appointment && (
                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                          <Calendar className="h-5 w-5" />
                          Información de la Cita
                        </h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-blue-700 font-medium">
                              Cliente:
                            </span>
                            <p className="text-blue-900 font-semibold">
                              {selectedChecklist.appointment.author.fullName}{" "}
                              {selectedChecklist.appointment.author.fullSurname}
                            </p>
                            <p className="text-blue-600 text-xs">
                              ID:{" "}
                              {selectedChecklist.appointment.author.identified}
                            </p>
                          </div>
                          <div>
                            <span className="text-blue-700 font-medium">
                              Ubicación:
                            </span>
                            <p className="text-blue-900 flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {selectedChecklist.appointment.ubicacion}
                            </p>
                          </div>
                          {selectedChecklist.appointment.employedAuthor && (
                            <div>
                              <span className="text-blue-700 font-medium">
                                Técnico Asignado:
                              </span>
                              <p className="text-blue-900">
                                {
                                  selectedChecklist.appointment.employedAuthor
                                    .name
                                }
                              </p>
                              <p className="text-blue-600 text-xs">
                                {
                                  selectedChecklist.appointment.employedAuthor
                                    .role
                                }
                              </p>
                            </div>
                          )}
                          <div>
                            <span className="text-blue-700 font-medium">
                              Estado de la Cita:
                            </span>
                            <p className="text-blue-900 font-medium">
                              {selectedChecklist.appointment.appointmentState}
                            </p>
                          </div>
                          {selectedChecklist.appointment.details && (
                            <div className="col-span-2">
                              <span className="text-blue-700 font-medium">
                                Detalles de la Cita:
                              </span>
                              <p className="text-blue-900">
                                {selectedChecklist.appointment.details}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Información del vehículo */}
                    <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                      <div>
                        <Label className="text-gray-600 text-sm">
                          Técnico Responsable
                        </Label>
                        <p className="font-semibold text-gray-900">
                          {selectedChecklist.technicianName}
                        </p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-sm">
                          Kilometraje
                        </Label>
                        <p className="font-semibold text-gray-900">
                          {selectedChecklist.mileage}
                        </p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-sm">
                          Nivel de Combustible
                        </Label>
                        <div className="flex items-center gap-3">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{
                                width: `${selectedChecklist.fuelLevel}%`,
                              }}
                            />
                          </div>
                          <span className="font-semibold text-gray-900 text-sm">
                            {selectedChecklist.fuelLevel}%
                          </span>
                        </div>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-sm">
                          Tipo de Revisión
                        </Label>
                        <p className="font-semibold text-gray-900">
                          {selectedChecklist.checkType}
                        </p>
                      </div>
                    </div>

                    {/* Notas generales */}
                    {selectedChecklist.generalNotes && (
                      <div>
                        <Label className="text-gray-700 font-semibold mb-2 block">
                          Notas Generales
                        </Label>
                        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                          <p className="text-gray-700 whitespace-pre-wrap">
                            {selectedChecklist.generalNotes}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Items del checklist */}
                    {selectedChecklist.items &&
                      selectedChecklist.items.length > 0 && (
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-lg text-gray-900">
                              Items del Checklist
                            </h3>
                            <Badge variant="secondary" className="gap-1">
                              <CheckCircle2 className="h-4 w-4" />
                              {
                                selectedChecklist.items.filter((i) => i.checked)
                                  .length
                              }{" "}
                              / {selectedChecklist.items.length} verificados
                            </Badge>
                          </div>

                          {/* Agrupar items por categoría */}
                          {ITEM_CATEGORIES.map((category) => {
                            const categoryItems =
                              selectedChecklist.items?.filter(
                                (item) => item.category === category,
                              );
                            if (!categoryItems || categoryItems.length === 0)
                              return null;

                            return (
                              <div key={category} className="mb-4">
                                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2 bg-gray-100 px-3 py-2 rounded">
                                  <Settings className="h-4 w-4 text-gray-600" />
                                  {category}
                                  <Badge variant="outline" className="ml-auto">
                                    {categoryItems.length}
                                  </Badge>
                                </h4>
                                <div className="space-y-2 ml-4">
                                  {categoryItems.map((item) => (
                                    <div
                                      key={item.id}
                                      className="border rounded-lg p-3 bg-white hover:shadow-sm transition-shadow"
                                    >
                                      <div className="flex items-start gap-3">
                                        <div className="flex-shrink-0 mt-1">
                                          {item.checked ? (
                                            <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center">
                                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                                            </div>
                                          ) : (
                                            <div className="h-5 w-5 rounded-full border-2 border-gray-300 flex items-center justify-center">
                                              <AlertCircle className="h-3 w-3 text-gray-400" />
                                            </div>
                                          )}
                                        </div>
                                        <div className="flex-1">
                                          <div className="flex items-center justify-between">
                                            <span className="font-medium text-gray-900">
                                              {item.label}
                                            </span>
                                            {item.condition && (
                                              <Badge
                                                variant="outline"
                                                className={cn(
                                                  "text-xs",
                                                  item.condition ===
                                                    "Excelente" &&
                                                    "bg-green-50 text-green-700 border-green-200",
                                                  item.condition === "Bueno" &&
                                                    "bg-blue-50 text-blue-700 border-blue-200",
                                                  item.condition ===
                                                    "Regular" &&
                                                    "bg-yellow-50 text-yellow-700 border-yellow-200",
                                                  item.condition === "Malo" &&
                                                    "bg-orange-50 text-orange-700 border-orange-200",
                                                  item.condition ===
                                                    "Requiere Atención" &&
                                                    "bg-red-50 text-red-700 border-red-200",
                                                )}
                                              >
                                                {item.condition}
                                              </Badge>
                                            )}
                                          </div>
                                          {item.notes && (
                                            <p className="text-sm text-gray-600 mt-1 italic">
                                              {item.notes}
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                    {/* Botón para volver */}
                    <div className="pt-4 border-t">
                      <Button
                        variant="outline"
                        onClick={() => setActiveTab("list")}
                        className="gap-2"
                      >
                        ← Volver a la lista
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Diálogo de confirmación de eliminación */}
        <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>¿Eliminar checklist?</DialogTitle>
              <DialogDescription>
                Esta acción no se puede deshacer. El checklist y todos sus items
                asociados serán eliminados permanentemente.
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
                  <>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Eliminar
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default VehicleChecklistManager;
