"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Car,
  User,
  Phone,
  Mail,
  MapPin,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

// Interfaces
interface ClientContact {
  phoneNumber: string;
  email: string;
  address?: string;
}

interface ClientVehicle {
  id: number;
  brand: string;
  model: string;
  year: number;
  engineDisplacement: number;
  description?: string;
}

interface Client {
  id?: number;
  fullName: string;
  fullSurname: string;
  identified: string;
  clientState: boolean;
  clientContact: ClientContact[];
  clientVehicle: ClientVehicle[];
}

interface CreateClientPayload {
  fullName: string;
  fullSurname: string;
  identified: string;
  clientContact: {
    phoneNumber: string;
    email: string;
    address?: string;
  };
}

interface CreateVehiclePayload {
  brand: string;
  model: string;
  year: number;
  engineDisplacement: number;
  description?: string;
  clientId: number;
}

interface UpdateVehiclePayload {
  brand: string;
  model: string;
  year: number;
  engineDisplacement: number;
  description?: string;
}

export default function ClientVehicleManager() {
  const [clients, setClients] = useState<Client[]>([]);
  const [vehicles, setVehicles] = useState<ClientVehicle[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<ClientVehicle | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const API_CLIENT_URL = "/backend/api/protected/clientPage";
  const API_VEHICLE_URL = "/backend/api/protected/clientVehicle";

  // Estados para formularios
  const [clientForm, setClientForm] = useState({
    fullName: "",
    fullSurname: "",
    identified: "",
    phoneNumber: "",
    email: "",
    address: "",
  });

  const [contactForm, setContactForm] = useState({
    phoneNumber: "",
    email: "",
    address: "",
  });

  const [vehicleForm, setVehicleForm] = useState({
    brand: "",
    model: "",
    year: "",
    engineDisplacement: "",
    description: "",
    clientId: null as number | null,
  });

  // Fetch de datos
  const fetchClients = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_CLIENT_URL);
      if (!response.ok) throw new Error("Error fetching clients");
      const data: Client[] = await response.json();
      setClients(data);
    } catch (error) {
      console.error("Error fetching clients:", error);
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchVehicles = async () => {
    try {
      const response = await fetch(API_VEHICLE_URL);
      if (!response.ok) throw new Error("Error fetching vehicles");
      const data: ClientVehicle[] = await response.json();
      console.log("Vehículos con ID obtenidos:", data);
      setVehicles(data);
    } catch (error) {
      console.error("Error fetching vehicles:", error);
      setVehicles([]);
    }
  };

  useEffect(() => {
    fetchClients();
    fetchVehicles();
  }, []);

  // Función para obtener vehículos de un cliente con IDs correctos
  const getClientVehiclesWithIds = (clientId: number): ClientVehicle[] => {
    const client = clients.find((c) => c.id === clientId);
    if (!client) return [];

    // Combinar vehículos del cliente con los IDs de la API de vehículos
    return client.clientVehicle.map((clientVehicle) => {
      // Buscar el vehículo correspondiente en la lista con IDs
      const vehicleWithId = vehicles.find(
        (v) =>
          v.brand === clientVehicle.brand &&
          v.model === clientVehicle.model &&
          v.year === clientVehicle.year &&
          v.engineDisplacement === clientVehicle.engineDisplacement,
      );

      // Si encontramos un match, usar el ID real, sino usar un ID temporal (solo para UI)
      return vehicleWithId ? vehicleWithId : { ...clientVehicle, id: -1 };
    });
  };

  // CRUD para Clientes - SOLO CREACIÓN
  const handleClientSubmit = async () => {
    try {
      if (selectedClient && selectedClient.id) {
        // NO permitir edición de cliente existente desde este modal
        console.warn(
          "⚠️ La edición de clientes se hace desde el modal de contacto",
        );
        setClientModalOpen(false);
        return;
      } else {
        // Crear nuevo cliente - estructura normal
        const payload: CreateClientPayload = {
          fullName: clientForm.fullName,
          fullSurname: clientForm.fullSurname,
          identified: clientForm.identified,
          clientContact: {
            phoneNumber: clientForm.phoneNumber,
            email: clientForm.email,
            ...(clientForm.address && { address: clientForm.address }),
          },
        };

        console.log("🆕 Creando cliente:", payload);

        const response = await fetch(API_CLIENT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Error response:", errorText);
          throw new Error(`Error creating client: ${response.status}`);
        }

        console.log("✅ Cliente creado exitosamente");
      }

      await fetchClients();
      resetClientForm();
      setClientModalOpen(false);
    } catch (error) {
      console.error("❌ Error en handleClientSubmit:", error);
      alert(
        "Error al guardar el cliente. Revisa la consola para más detalles.",
      );
    }
  };

  // CRUD para Contacto - ACTUALIZACIÓN
  const handleContactSubmit = async () => {
    try {
      if (selectedClient && selectedClient.id) {
        // Actualizar solo contacto - ESTRUCTURA CORRECTA para el backend
        const updatePayload = {
          phoneNumber: contactForm.phoneNumber,
          email: contactForm.email,
          address: contactForm.address || null,
          clientState: true,
        };

        console.log("📞 Actualizando contacto:", updatePayload);

        const response = await fetch(`${API_CLIENT_URL}/${selectedClient.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatePayload),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Error response:", errorText);
          throw new Error(`Error updating contact: ${response.status}`);
        }

        console.log("✅ Contacto actualizado exitosamente");
        await fetchClients();
        setContactModalOpen(false);
      }
    } catch (error) {
      console.error("❌ Error en handleContactSubmit:", error);
      alert(
        "Error al actualizar el contacto. Revisa la consola para más detalles.",
      );
    }
  };

  // CRUD para Vehículos
  const handleVehicleSubmit = async () => {
    try {
      console.log("🚗 Iniciando submit de vehículo...");
      console.log("selectedVehicle:", selectedVehicle);
      console.log("vehicleForm:", vehicleForm);

      if (selectedVehicle && selectedVehicle.id && selectedVehicle.id > 0) {
        // Actualizar vehículo existente
        const updatePayload: UpdateVehiclePayload = {
          brand: vehicleForm.brand,
          model: vehicleForm.model,
          year: parseInt(vehicleForm.year),
          engineDisplacement: parseInt(vehicleForm.engineDisplacement),
          ...(vehicleForm.description && {
            description: vehicleForm.description,
          }),
        };

        console.log("🔄 Actualizando vehículo con ID:", selectedVehicle.id);
        console.log("Payload:", updatePayload);

        const response = await fetch(
          `${API_VEHICLE_URL}/${selectedVehicle.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(updatePayload),
          },
        );

        console.log("Response status:", response.status);

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Error response:", errorText);
          throw new Error(
            `Error updating vehicle: ${response.status} ${errorText}`,
          );
        }

        const updatedVehicle = await response.json();
        console.log("✅ Vehículo actualizado:", updatedVehicle);
      } else {
        // Crear nuevo vehículo
        const payload: CreateVehiclePayload = {
          brand: vehicleForm.brand,
          model: vehicleForm.model,
          year: parseInt(vehicleForm.year),
          engineDisplacement: parseInt(vehicleForm.engineDisplacement),
          ...(vehicleForm.description && {
            description: vehicleForm.description,
          }),
          clientId: vehicleForm.clientId!,
        };

        console.log("🆕 Creando nuevo vehículo:", payload);

        const response = await fetch(API_VEHICLE_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        console.log("Response status:", response.status);

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Error response:", errorText);
          throw new Error(
            `Error creating vehicle: ${response.status} ${errorText}`,
          );
        }

        const newVehicle = await response.json();
        console.log("✅ Vehículo creado:", newVehicle);
      }

      // Actualizar datos
      await fetchVehicles();
      await fetchClients();
      resetVehicleForm();
      setVehicleModalOpen(false);

      console.log("✅ Operación completada exitosamente");
    } catch (error) {
      console.error("❌ Error en handleVehicleSubmit:", error);
      alert(
        "Error al guardar el vehículo. Revisa la consola para más detalles.",
      );
    }
  };

  const handleDelete = async () => {
    try {
      if (deleteTarget.type === "client") {
        const response = await fetch(`${API_CLIENT_URL}/${deleteTarget.id}`, {
          method: "DELETE",
        });

        if (!response.ok) throw new Error("Error deleting client");
        await fetchClients();
      } else if (
        deleteTarget.type === "vehicle" &&
        deleteTarget.id &&
        deleteTarget.id > 0
      ) {
        console.log("Eliminando vehículo con ID:", deleteTarget.id);
        const response = await fetch(`${API_VEHICLE_URL}/${deleteTarget.id}`, {
          method: "DELETE",
        });

        if (!response.ok) throw new Error("Error deleting vehicle");
        await fetchVehicles();
        await fetchClients();
      } else {
        console.error("ID de vehículo no válido para eliminar:", deleteTarget);
      }

      setDeleteDialogOpen(false);
      setDeleteTarget(null);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  // Funciones auxiliares
  const resetClientForm = () => {
    setClientForm({
      fullName: "",
      fullSurname: "",
      identified: "",
      phoneNumber: "",
      email: "",
      address: "",
    });
    setSelectedClient(null);
  };

  const resetContactForm = () => {
    setContactForm({
      phoneNumber: "",
      email: "",
      address: "",
    });
  };

  const resetVehicleForm = () => {
    setVehicleForm({
      brand: "",
      model: "",
      year: "",
      engineDisplacement: "",
      description: "",
      clientId: null,
    });
    setSelectedVehicle(null);
  };

  const editClient = (client: Client) => {
    setSelectedClient(client);
    const contact = client.clientContact[0] || {};
    setClientForm({
      fullName: client.fullName,
      fullSurname: client.fullSurname,
      identified: client.identified,
      phoneNumber: contact.phoneNumber || "",
      email: contact.email || "",
      address: contact.address || "",
    });
    setClientModalOpen(true);
  };

  const editContact = (client: Client) => {
    setSelectedClient(client);
    const contact = client.clientContact[0] || {};
    setContactForm({
      phoneNumber: contact.phoneNumber || "",
      email: contact.email || "",
      address: contact.address || "",
    });
    setContactModalOpen(true);
  };

  const editVehicle = (vehicle: ClientVehicle, clientId: number) => {
    console.log("✏️ Editando vehículo:", vehicle);
    console.log("ID del vehículo:", vehicle.id);
    console.log("ID del cliente:", clientId);

    setSelectedVehicle(vehicle);
    setVehicleForm({
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year.toString(),
      engineDisplacement: vehicle.engineDisplacement.toString(),
      description: vehicle.description || "",
      clientId: clientId,
    });
    setVehicleModalOpen(true);
  };

  const openDeleteDialog = (target: any, type: string) => {
    console.log("Abriendo diálogo de eliminación:", target, type);
    setDeleteTarget({ ...target, type });
    setDeleteDialogOpen(true);
  };

  const filteredClients = clients.filter(
    (client) =>
      client.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.fullSurname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.identified.includes(searchTerm) ||
      client.clientContact.some((c) =>
        c.email.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
  );

  // Debug: mostrar datos actuales
  useEffect(() => {
    console.log("Clientes:", clients);
    console.log("Vehículos con IDs:", vehicles);

    // Verificar si hay vehículos sin ID
    clients.forEach((client) => {
      const clientVehicles = getClientVehiclesWithIds(client.id!);
      const vehiclesWithoutId = clientVehicles.filter((v) => v.id <= 0);
      if (vehiclesWithoutId.length > 0) {
        console.log(
          `⚠️ Cliente ${client.id} tiene vehículos sin ID:`,
          vehiclesWithoutId,
        );
      }
    });
  }, [clients, vehicles]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">
          Gestión de Clientes y Vehículos
        </h2>
        <p className="text-slate-600">
          Administra clientes y vehículos del taller de forma separada
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Clientes</CardTitle>
              <CardDescription>
                Gestiona la información de tus clientes
              </CardDescription>
            </div>
            <Dialog open={clientModalOpen} onOpenChange={setClientModalOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetClientForm}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nuevo Cliente
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {selectedClient
                      ? "Información del Cliente"
                      : "Nuevo Cliente"}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedClient
                      ? "Solo lectura - Para editar contacto use el botón 'Editar Contacto'"
                      : "Ingresa los datos del nuevo cliente"}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Nombres *</Label>
                      <Input
                        id="fullName"
                        value={clientForm.fullName}
                        onChange={(e) =>
                          setClientForm({
                            ...clientForm,
                            fullName: e.target.value,
                          })
                        }
                        placeholder="Juan Carlos"
                        required
                        disabled={!!selectedClient}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fullSurname">Apellidos *</Label>
                      <Input
                        id="fullSurname"
                        value={clientForm.fullSurname}
                        onChange={(e) =>
                          setClientForm({
                            ...clientForm,
                            fullSurname: e.target.value,
                          })
                        }
                        placeholder="Rodríguez Pérez"
                        required
                        disabled={!!selectedClient}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="identified">Identificación *</Label>
                    <Input
                      id="identified"
                      value={clientForm.identified}
                      onChange={(e) =>
                        setClientForm({
                          ...clientForm,
                          identified: e.target.value,
                        })
                      }
                      placeholder="1234567890"
                      disabled={!!selectedClient}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phoneNumber">Teléfono *</Label>
                      <Input
                        id="phoneNumber"
                        value={clientForm.phoneNumber}
                        onChange={(e) =>
                          setClientForm({
                            ...clientForm,
                            phoneNumber: e.target.value,
                          })
                        }
                        placeholder="3001234567"
                        required
                        disabled={!!selectedClient}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={clientForm.email}
                        onChange={(e) =>
                          setClientForm({
                            ...clientForm,
                            email: e.target.value,
                          })
                        }
                        placeholder="cliente@email.com"
                        required
                        disabled={!!selectedClient}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Dirección</Label>
                    <Input
                      id="address"
                      value={clientForm.address}
                      onChange={(e) =>
                        setClientForm({
                          ...clientForm,
                          address: e.target.value,
                        })
                      }
                      placeholder="Calle 45 #23-12"
                      disabled={!!selectedClient}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setClientModalOpen(false)}
                  >
                    {selectedClient ? "Cerrar" : "Cancelar"}
                  </Button>
                  {!selectedClient && (
                    <Button type="button" onClick={handleClientSubmit}>
                      Crear Cliente
                    </Button>
                  )}
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar por nombre, identificación o email..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {clients.length === 0 && !searchTerm ? (
            <div className="text-center py-12">
              <User className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 text-lg font-medium mb-2">
                No hay clientes registrados
              </p>
              <p className="text-slate-400 text-sm">
                Comienza agregando tu primer cliente
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {filteredClients.map((client) => {
                  const contact = client.clientContact[0] || {};
                  const clientVehicles = getClientVehiclesWithIds(client.id!);

                  console.log(
                    `Vehículos del cliente ${client.id} con IDs:`,
                    clientVehicles,
                  );

                  return (
                    <Card
                      key={client.id}
                      className="overflow-hidden hover:shadow-md transition-shadow"
                    >
                      <CardHeader className="bg-slate-50 border-b">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <User className="w-5 h-5 text-slate-600" />
                              <CardTitle className="text-xl">
                                {client.fullName} {client.fullSurname}
                              </CardTitle>
                              <Badge
                                variant={
                                  client.clientState ? "default" : "secondary"
                                }
                              >
                                {client.clientState ? "Activo" : "Inactivo"}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-slate-600">
                              <div className="flex items-center gap-1">
                                <User className="w-4 h-4" />
                                <span>{client.identified}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Phone className="w-4 h-4" />
                                <span>{contact.phoneNumber}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Mail className="w-4 h-4" />
                                <span>{contact.email}</span>
                              </div>
                              {contact.address && (
                                <div className="flex items-center gap-1">
                                  <MapPin className="w-4 h-4" />
                                  <span>{contact.address}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => editClient(client)}
                            >
                              <User className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => editContact(client)}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openDeleteDialog(client, "client")}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-semibold flex items-center gap-2">
                            <Car className="w-4 h-4" />
                            Vehículos ({clientVehicles.length})
                          </h4>
                          <Dialog
                            open={vehicleModalOpen}
                            onOpenChange={setVehicleModalOpen}
                          >
                            <DialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  resetVehicleForm();
                                  setVehicleForm({
                                    ...vehicleForm,
                                    clientId: client.id!,
                                  });
                                }}
                              >
                                <Plus className="w-4 h-4 mr-1" />
                                Agregar Vehículo
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>
                                  {selectedVehicle
                                    ? `Editar Vehículo (ID: ${selectedVehicle.id})`
                                    : "Nuevo Vehículo"}
                                </DialogTitle>
                                <DialogDescription>
                                  {selectedVehicle
                                    ? "Actualiza los datos del vehículo"
                                    : "Registra un nuevo vehículo para este cliente"}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="brand">Marca *</Label>
                                    <Input
                                      id="brand"
                                      value={vehicleForm.brand}
                                      onChange={(e) =>
                                        setVehicleForm({
                                          ...vehicleForm,
                                          brand: e.target.value,
                                        })
                                      }
                                      placeholder="Toyota"
                                      required
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="model">Modelo *</Label>
                                    <Input
                                      id="model"
                                      value={vehicleForm.model}
                                      onChange={(e) =>
                                        setVehicleForm({
                                          ...vehicleForm,
                                          model: e.target.value,
                                        })
                                      }
                                      placeholder="Corolla"
                                      required
                                    />
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="year">Año *</Label>
                                    <Input
                                      id="year"
                                      type="number"
                                      value={vehicleForm.year}
                                      onChange={(e) =>
                                        setVehicleForm({
                                          ...vehicleForm,
                                          year: e.target.value,
                                        })
                                      }
                                      placeholder="2020"
                                      required
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="engineDisplacement">
                                      Cilindraje (cc) *
                                    </Label>
                                    <Input
                                      id="engineDisplacement"
                                      type="number"
                                      value={vehicleForm.engineDisplacement}
                                      onChange={(e) =>
                                        setVehicleForm({
                                          ...vehicleForm,
                                          engineDisplacement: e.target.value,
                                        })
                                      }
                                      placeholder="1800"
                                      required
                                    />
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="description">
                                    Descripción
                                  </Label>
                                  <Input
                                    id="description"
                                    value={vehicleForm.description}
                                    onChange={(e) =>
                                      setVehicleForm({
                                        ...vehicleForm,
                                        description: e.target.value,
                                      })
                                    }
                                    placeholder="Sedán gris, placas ABC123..."
                                  />
                                </div>
                              </div>
                              <DialogFooter>
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => setVehicleModalOpen(false)}
                                >
                                  Cancelar
                                </Button>
                                <Button
                                  type="button"
                                  onClick={handleVehicleSubmit}
                                >
                                  {selectedVehicle
                                    ? "Actualizar"
                                    : "Agregar Vehículo"}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        </div>

                        {clientVehicles.length > 0 ? (
                          <div className="grid gap-2">
                            {clientVehicles.map((vehicle, index) => (
                              <div
                                key={
                                  vehicle.id || `vehicle-${client.id}-${index}`
                                }
                                className="flex justify-between items-center p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                              >
                                <div className="flex-1">
                                  <div className="font-medium text-slate-900">
                                    {vehicle.brand} {vehicle.model} -{" "}
                                    {vehicle.year}
                                    {vehicle.id <= 0 && " (ID pendiente)"}
                                  </div>
                                  <div className="text-sm text-slate-600">
                                    {vehicle.engineDisplacement}cc{" "}
                                    {vehicle.description &&
                                      `• ${vehicle.description}`}
                                    {vehicle.id > 0 && ` • ID: ${vehicle.id}`}
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                      editVehicle(vehicle, client.id!)
                                    }
                                    disabled={vehicle.id <= 0}
                                  >
                                    <Edit2 className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                      openDeleteDialog(vehicle, "vehicle")
                                    }
                                    className="text-red-600 hover:text-red-700"
                                    disabled={vehicle.id <= 0}
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-center text-slate-400 py-4">
                            No hay vehículos registrados
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {filteredClients.length === 0 && searchTerm && (
                <div className="text-center py-12">
                  <User className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">
                    No se encontraron clientes con "{searchTerm}"
                  </p>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Modal para editar contacto */}
      <Dialog open={contactModalOpen} onOpenChange={setContactModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Contacto</DialogTitle>
            <DialogDescription>
              Actualiza la información de contacto del cliente
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="contact-phone">Teléfono *</Label>
              <Input
                id="contact-phone"
                value={contactForm.phoneNumber}
                onChange={(e) =>
                  setContactForm({
                    ...contactForm,
                    phoneNumber: e.target.value,
                  })
                }
                placeholder="3001234567"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-email">Email *</Label>
              <Input
                id="contact-email"
                type="email"
                value={contactForm.email}
                onChange={(e) =>
                  setContactForm({
                    ...contactForm,
                    email: e.target.value,
                  })
                }
                placeholder="cliente@email.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-address">Dirección</Label>
              <Input
                id="contact-address"
                value={contactForm.address}
                onChange={(e) =>
                  setContactForm({
                    ...contactForm,
                    address: e.target.value,
                  })
                }
                placeholder="Calle 45 #23-12"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setContactModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="button" onClick={handleContactSubmit}>
              Actualizar Contacto
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer.{" "}
              {deleteTarget?.type === "client"
                ? "Se eliminará el cliente y todos sus vehículos asociados."
                : "Se eliminará este vehículo permanentemente."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={
                deleteTarget?.type === "vehicle" &&
                (!deleteTarget?.id || deleteTarget?.id <= 0)
              }
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
