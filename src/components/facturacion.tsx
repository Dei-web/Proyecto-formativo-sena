import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Download,
  FileText,
  DollarSign,
  User,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

// Types
interface Client {
  id: number;
  fullName: string;
  fullSurname: string;
  identified: string;
}

interface Service {
  id: number;
  name: string;
  price: number;
}

interface Piece {
  id: number;
  name: string;
  price: number;
  stock: number;
}

interface InvoiceDetail {
  amount: number;
  subtotal: number;
  extra: number;
  description: string;
}

interface Invoice {
  id: number;
  createAt: string;
  total: number;
  client: Client;
  invoiceDetail: InvoiceDetail;
}

interface DetailLine {
  serviceId: string;
  pieceId: string;
  amount: number;
  description: string;
  extra: number;
}

interface NewInvoice {
  clientId: string;
  details: DetailLine[];
}

export default function InvoiceManagement() {
  // Estados principales
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Estados de modales
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);

  // Estado de la factura seleccionada
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Estado del formulario de nueva factura
  const [newInvoice, setNewInvoice] = useState<NewInvoice>({
    clientId: "",
    details: [
      {
        serviceId: "",
        pieceId: "",
        amount: 1,
        description: "",
        extra: 0,
      },
    ],
  });

  // Simulación de datos iniciales (reemplazar con API calls)
  useEffect(() => {
    void fetchInvoices();
    void fetchClients();
    void fetchServices();
    void fetchPieces();
  }, []);

  // === FUNCIONES API (Placeholder) ===

  const fetchInvoices = async (): Promise<void> => {
    setLoading(true);
    try {
      // TODO: Reemplazar con tu API
      // const response = await fetch('/api/invoices');
      // const data = await response.json();

      // Datos de ejemplo
      const mockData: Invoice[] = [
        {
          id: 1,
          createAt: new Date().toISOString(),
          total: 450000,
          client: {
            id: 1,
            fullName: "Juan",
            fullSurname: "Pérez",
            identified: "123456",
          },
          invoiceDetail: {
            amount: 2,
            subtotal: 400000,
            extra: 50000,
            description: "Cambio de aceite y filtros",
          },
        },
        {
          id: 2,
          createAt: new Date(Date.now() - 86400000).toISOString(),
          total: 850000,
          client: {
            id: 2,
            fullName: "María",
            fullSurname: "González",
            identified: "789012",
          },
          invoiceDetail: {
            amount: 1,
            subtotal: 800000,
            extra: 50000,
            description: "Reparación de motor",
          },
        },
      ];

      setInvoices(mockData);
    } catch (error) {
      console.error("Error fetching invoices:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async (): Promise<void> => {
    try {
      // TODO: Reemplazar con tu API
      // const response = await fetch('/api/clients');
      // const data = await response.json();

      const mockClients: Client[] = [
        { id: 1, fullName: "Juan", fullSurname: "Pérez", identified: "123456" },
        {
          id: 2,
          fullName: "María",
          fullSurname: "González",
          identified: "789012",
        },
      ];

      setClients(mockClients);
    } catch (error) {
      console.error("Error fetching clients:", error);
    }
  };

  const fetchServices = async (): Promise<void> => {
    try {
      // TODO: Reemplazar con tu API
      // const response = await fetch('/api/services');
      // const data = await response.json();

      const mockServices: Service[] = [
        { id: 1, name: "Cambio de aceite", price: 150000 },
        { id: 2, name: "Alineación y balanceo", price: 120000 },
        { id: 3, name: "Revisión general", price: 200000 },
      ];

      setServices(mockServices);
    } catch (error) {
      console.error("Error fetching services:", error);
    }
  };

  const fetchPieces = async (): Promise<void> => {
    try {
      // TODO: Reemplazar con tu API
      // const response = await fetch('/api/pieces');
      // const data = await response.json();

      const mockPieces: Piece[] = [
        { id: 1, name: "Filtro de aceite", price: 35000, stock: 25 },
        { id: 2, name: "Pastillas de freno", price: 180000, stock: 15 },
        { id: 3, name: "Batería", price: 450000, stock: 8 },
      ];

      setPieces(mockPieces);
    } catch (error) {
      console.error("Error fetching pieces:", error);
    }
  };

  const createInvoice = async (): Promise<void> => {
    try {
      setLoading(true);

      // TODO: Reemplazar con tu API
      // const response = await fetch('/api/invoices', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(newInvoice)
      // });
      // const data = await response.json();

      console.log("Creating invoice:", newInvoice);

      // Refrescar lista
      await fetchInvoices();
      setIsCreateModalOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error creating invoice:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateInvoice = async (): Promise<void> => {
    try {
      setLoading(true);

      // TODO: Reemplazar con tu API
      // const response = await fetch(`/api/invoices/${selectedInvoice.id}`, {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(selectedInvoice)
      // });

      console.log("Updating invoice:", selectedInvoice);

      await fetchInvoices();
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error updating invoice:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteInvoice = async (): Promise<void> => {
    try {
      setLoading(true);

      // TODO: Reemplazar con tu API
      // await fetch(`/api/invoices/${selectedInvoice.id}`, {
      //   method: 'DELETE'
      // });

      console.log("Deleting invoice:", selectedInvoice?.id);

      await fetchInvoices();
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error("Error deleting invoice:", error);
    } finally {
      setLoading(false);
    }
  };

  // === FUNCIONES AUXILIARES ===

  const resetForm = (): void => {
    setNewInvoice({
      clientId: "",
      details: [
        {
          serviceId: "",
          pieceId: "",
          amount: 1,
          description: "",
          extra: 0,
        },
      ],
    });
  };

  const addDetailLine = (): void => {
    setNewInvoice({
      ...newInvoice,
      details: [
        ...newInvoice.details,
        {
          serviceId: "",
          pieceId: "",
          amount: 1,
          description: "",
          extra: 0,
        },
      ],
    });
  };

  const removeDetailLine = (index: number): void => {
    const newDetails = newInvoice.details.filter(
      (_: DetailLine, i: number) => i !== index,
    );
    setNewInvoice({ ...newInvoice, details: newDetails });
  };

  const updateDetailLine = (
    index: number,
    field: keyof DetailLine,
    value: string | number,
  ): void => {
    const newDetails = [...newInvoice.details];
    // @ts-expect-error - Dynamic field assignment
    newDetails[index][field] = value;
    setNewInvoice({ ...newInvoice, details: newDetails });
  };

  const calculateTotal = (): number => {
    return newInvoice.details.reduce((total: number, detail: DetailLine) => {
      const service = services.find(
        (s: Service) => s.id === parseInt(detail.serviceId),
      );
      const piece = pieces.find(
        (p: Piece) => p.id === parseInt(detail.pieceId),
      );
      const servicePrice = service ? service.price : 0;
      const piecePrice = piece ? piece.price * detail.amount : 0;
      return (
        total +
        servicePrice +
        piecePrice +
        parseFloat(detail.extra.toString() || "0")
      );
    }, 0);
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString("es-CO", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const filteredInvoices = invoices.filter(
    (invoice: Invoice) =>
      invoice.client.fullName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      invoice.client.fullSurname
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      invoice.client.identified.includes(searchTerm),
  );

  // === COMPONENTES DE RENDERIZADO ===

  return (
    <div className="w-full h-full p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Facturación</h1>
          <p className="text-muted-foreground">
            Gestiona las facturas de servicios y repuestos
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)} size="lg">
          <Plus className="mr-2 h-4 w-4" />
          Nueva Factura
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Facturado
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                invoices.reduce(
                  (sum: number, inv: Invoice) => sum + inv.total,
                  0,
                ),
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {invoices.length} facturas emitidas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Factura Promedio
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                invoices.length > 0
                  ? invoices.reduce(
                      (sum: number, inv: Invoice) => sum + inv.total,
                      0,
                    ) / invoices.length
                  : 0,
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Valor promedio por servicio
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Clientes Atendidos
            </CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                new Set(invoices.map((inv: Invoice) => inv.client.identified))
                  .size
              }
            </div>
            <p className="text-xs text-muted-foreground">Clientes únicos</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por cliente o identificación..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
      <Card>
        <CardContent className="pt-6">
          <div className="rounded-md border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                      N° Factura
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                      Fecha
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                      Cliente
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                      Identificación
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                      Descripción
                    </th>
                    <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">
                      Total
                    </th>
                    <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="h-24 text-center">
                        Cargando facturas...
                      </td>
                    </tr>
                  ) : filteredInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="h-24 text-center">
                        No se encontraron facturas
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map((invoice: Invoice) => (
                      <tr
                        key={invoice.id}
                        className="border-b transition-colors hover:bg-muted/50"
                      >
                        <td className="p-4 align-middle font-medium">
                          #{invoice.id.toString().padStart(6, "0")}
                        </td>
                        <td className="p-4 align-middle">
                          {formatDate(invoice.createAt)}
                        </td>
                        <td className="p-4 align-middle">
                          {invoice.client.fullName} {invoice.client.fullSurname}
                        </td>
                        <td className="p-4 align-middle">
                          {invoice.client.identified}
                        </td>
                        <td className="p-4 align-middle max-w-xs truncate">
                          {invoice.invoiceDetail?.description || "N/A"}
                        </td>
                        <td className="p-4 align-middle text-right font-semibold">
                          {formatCurrency(invoice.total)}
                        </td>
                        <td className="p-4 align-middle text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedInvoice(invoice);
                                  setIsViewModalOpen(true);
                                }}
                              >
                                <Eye className="mr-2 h-4 w-4" />
                                Ver detalle
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedInvoice(invoice);
                                  setIsEditModalOpen(true);
                                }}
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Download className="mr-2 h-4 w-4" />
                                Descargar PDF
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => {
                                  setSelectedInvoice(invoice);
                                  setIsDeleteModalOpen(true);
                                }}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modal: Crear Factura */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="!max-w-[90vw] w-[90vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nueva Factura</DialogTitle>
            <DialogDescription>
              Crea una nueva factura seleccionando el cliente, servicios y
              repuestos
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Selección de Cliente */}
            <div className="space-y-2">
              <Label htmlFor="client">Cliente *</Label>
              <Select
                value={newInvoice.clientId}
                onValueChange={(value: string) =>
                  setNewInvoice({ ...newInvoice, clientId: value })
                }
              >
                <SelectTrigger id="client">
                  <SelectValue placeholder="Selecciona un cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client: Client) => (
                    <SelectItem key={client.id} value={client.id.toString()}>
                      {client.fullName} {client.fullSurname} -{" "}
                      {client.identified}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Detalles de Factura */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base">Detalles de Factura</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addDetailLine}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar línea
                </Button>
              </div>

              {newInvoice.details.map((detail: DetailLine, index: number) => (
                <Card key={index}>
                  <CardContent className="pt-6 space-y-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">
                        Línea {index + 1}
                      </span>
                      {newInvoice.details.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeDetailLine(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Servicio</Label>
                        <Select
                          value={detail.serviceId}
                          onValueChange={(value: string) =>
                            updateDetailLine(index, "serviceId", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un servicio" />
                          </SelectTrigger>
                          <SelectContent>
                            {services.map((service: Service) => (
                              <SelectItem
                                key={service.id}
                                value={service.id.toString()}
                              >
                                {service.name} - {formatCurrency(service.price)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Repuesto</Label>
                        <Select
                          value={detail.pieceId}
                          onValueChange={(value: string) =>
                            updateDetailLine(index, "pieceId", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un repuesto" />
                          </SelectTrigger>
                          <SelectContent>
                            {pieces.map((piece: Piece) => (
                              <SelectItem
                                key={piece.id}
                                value={piece.id.toString()}
                              >
                                {piece.name} - {formatCurrency(piece.price)}{" "}
                                (Stock: {piece.stock})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Cantidad</Label>
                        <Input
                          type="number"
                          min="1"
                          value={detail.amount}
                          onChange={(e) =>
                            updateDetailLine(
                              index,
                              "amount",
                              parseInt(e.target.value) || 1,
                            )
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Cargo Extra</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={detail.extra === 0 ? "" : detail.extra}
                          onChange={(e) =>
                            updateDetailLine(
                              index,
                              "extra",
                              e.target.value === ""
                                ? 0
                                : parseFloat(e.target.value),
                            )
                          }
                          placeholder="0"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Descripción</Label>
                      <Textarea
                        placeholder="Describe los detalles del servicio..."
                        value={detail.description}
                        onChange={(e) =>
                          updateDetailLine(index, "description", e.target.value)
                        }
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Total */}
            <Card className="bg-muted/50">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between text-lg font-semibold">
                  <span>Total a Pagar:</span>
                  <span className="text-2xl">
                    {formatCurrency(calculateTotal())}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={() => void createInvoice()}
              disabled={loading || !newInvoice.clientId}
            >
              {loading ? "Creando..." : "Crear Factura"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Ver Detalle */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Detalle de Factura #
              {selectedInvoice?.id.toString().padStart(6, "0")}
            </DialogTitle>
            <DialogDescription>
              Información completa de la factura
            </DialogDescription>
          </DialogHeader>

          {selectedInvoice && (
            <div className="space-y-6 py-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label className="text-muted-foreground">Cliente</Label>
                  <p className="font-medium">
                    {selectedInvoice.client.fullName}{" "}
                    {selectedInvoice.client.fullSurname}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">
                    Identificación
                  </Label>
                  <p className="font-medium">
                    {selectedInvoice.client.identified}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Fecha</Label>
                  <p className="font-medium">
                    {formatDate(selectedInvoice.createAt)}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Total</Label>
                  <p className="text-xl font-bold">
                    {formatCurrency(selectedInvoice.total)}
                  </p>
                </div>
              </div>

              <Separator />

              <div>
                <Label className="text-muted-foreground">
                  Descripción del Servicio
                </Label>
                <p className="mt-2">
                  {selectedInvoice.invoiceDetail?.description || "N/A"}
                </p>
              </div>

              {selectedInvoice.invoiceDetail && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal:</span>
                      <span className="font-medium">
                        {formatCurrency(selectedInvoice.invoiceDetail.subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Extras:</span>
                      <span className="font-medium">
                        {formatCurrency(selectedInvoice.invoiceDetail.extra)}
                      </span>
                    </div>
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total:</span>
                      <span>{formatCurrency(selectedInvoice.total)}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
              Cerrar
            </Button>
            <Button>
              <Download className="mr-2 h-4 w-4" />
              Descargar PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Eliminar Factura */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar Factura?</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer. La factura #
              {selectedInvoice?.id.toString().padStart(6, "0")} será eliminada
              permanentemente.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => void deleteInvoice()}
              disabled={loading}
            >
              {loading ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
