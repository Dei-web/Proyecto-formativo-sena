"use client";

import React, { useState, useEffect } from "react";
import {
  Car,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  User,
  Calendar,
  MapPin,
  Phone,
  Save,
  ArrowLeft,
  Download,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface AppointmentItem {
  id: number;
  clientName: string;
  clientId: string;
  appointmentDate: string;
  appointmentTime: string;
  location: string;
  status: "ASIGNADA" | "COMPLETADA" | "PENDIENTE" | "CANCELADA";
  vehicleInfo: string;
  details: string;
  phoneNumber: string;
}

interface ChecklistItem {
  id: string;
  label: string;
  category: string;
  checked: boolean;
  condition?: "bueno" | "regular" | "malo" | "";
  notes?: string;
}

interface VehicleChecklist {
  appointmentId: number;
  checkType: "entrada" | "salida";
  checklistItems: ChecklistItem[];
  fuelLevel: number;
  mileage: string;
  generalNotes: string;
  technicianName: string;
  completedAt?: string;
}

const MOCK_APPOINTMENTS: AppointmentItem[] = [
  {
    id: 1,
    clientName: "Carlos Ramírez",
    clientId: "1234567890",
    appointmentDate: "16 Ene 2025",
    appointmentTime: "09:00",
    location: "Taller Central - Zona A",
    status: "ASIGNADA",
    vehicleInfo: "Toyota Corolla 2020",
    details: "Revisión de frenos y cambio de aceite",
    phoneNumber: "555-0101",
  },
  {
    id: 2,
    clientName: "María González",
    clientId: "0987654321",
    appointmentDate: "16 Ene 2025",
    appointmentTime: "10:30",
    location: "Taller Norte - Zona B",
    status: "PENDIENTE",
    vehicleInfo: "Honda Civic 2019",
    details: "Diagnóstico de motor",
    phoneNumber: "555-0102",
  },
  {
    id: 4,
    clientName: "Ana Martínez",
    clientId: "2233445566",
    appointmentDate: "17 Ene 2025",
    appointmentTime: "08:00",
    location: "Taller Central - Zona A",
    status: "ASIGNADA",
    vehicleInfo: "Mazda 3 2021",
    details: "Mantenimiento preventivo completo",
    phoneNumber: "555-0104",
  },
  {
    id: 6,
    clientName: "Laura Torres",
    clientId: "4455667788",
    appointmentDate: "18 Ene 2025",
    appointmentTime: "15:30",
    location: "Taller Sur - Zona C",
    status: "ASIGNADA",
    vehicleInfo: "Nissan Sentra 2022",
    details: "Cambio de llantas y alineación",
    phoneNumber: "555-0106",
  },
  {
    id: 7,
    clientName: "Pedro Jiménez",
    clientId: "5566778899",
    appointmentDate: "17 Ene 2025",
    appointmentTime: "13:00",
    location: "Taller Central - Zona A",
    status: "PENDIENTE",
    vehicleInfo: "Volkswagen Jetta 2020",
    details: "Revisión de sistema eléctrico",
    phoneNumber: "555-0107",
  },
];

const INITIAL_CHECKLIST_ITEMS: ChecklistItem[] = [
  // Exterior
  {
    id: "ext-1",
    label: "Carrocería y pintura",
    category: "Exterior",
    checked: false,
    condition: "",
  },
  {
    id: "ext-2",
    label: "Parabrisas y ventanas",
    category: "Exterior",
    checked: false,
    condition: "",
  },
  {
    id: "ext-3",
    label: "Espejos retrovisores",
    category: "Exterior",
    checked: false,
    condition: "",
  },
  {
    id: "ext-4",
    label: "Luces delanteras",
    category: "Exterior",
    checked: false,
    condition: "",
  },
  {
    id: "ext-5",
    label: "Luces traseras",
    category: "Exterior",
    checked: false,
    condition: "",
  },
  {
    id: "ext-6",
    label: "Llantas (presión y desgaste)",
    category: "Exterior",
    checked: false,
    condition: "",
  },
  {
    id: "ext-7",
    label: "Llanta de repuesto",
    category: "Exterior",
    checked: false,
    condition: "",
  },

  // Interior
  {
    id: "int-1",
    label: "Tapicería y asientos",
    category: "Interior",
    checked: false,
    condition: "",
  },
  {
    id: "int-2",
    label: "Tablero de instrumentos",
    category: "Interior",
    checked: false,
    condition: "",
  },
  {
    id: "int-3",
    label: "Sistema de audio",
    category: "Interior",
    checked: false,
    condition: "",
  },
  {
    id: "int-4",
    label: "Aire acondicionado",
    category: "Interior",
    checked: false,
    condition: "",
  },
  {
    id: "int-5",
    label: "Cinturones de seguridad",
    category: "Interior",
    checked: false,
    condition: "",
  },
  {
    id: "int-6",
    label: "Limpieza general",
    category: "Interior",
    checked: false,
    condition: "",
  },

  // Mecánico
  {
    id: "mec-1",
    label: "Nivel de aceite",
    category: "Mecánico",
    checked: false,
    condition: "",
  },
  {
    id: "mec-2",
    label: "Nivel de refrigerante",
    category: "Mecánico",
    checked: false,
    condition: "",
  },
  {
    id: "mec-3",
    label: "Líquido de frenos",
    category: "Mecánico",
    checked: false,
    condition: "",
  },
  {
    id: "mec-4",
    label: "Batería",
    category: "Mecánico",
    checked: false,
    condition: "",
  },
  {
    id: "mec-5",
    label: "Frenos",
    category: "Mecánico",
    checked: false,
    condition: "",
  },
  {
    id: "mec-6",
    label: "Suspensión",
    category: "Mecánico",
    checked: false,
    condition: "",
  },

  // Documentos y Accesorios
  {
    id: "doc-1",
    label: "Manual del vehículo",
    category: "Documentos",
    checked: false,
    condition: "",
  },
  {
    id: "doc-2",
    label: "Gato hidráulico",
    category: "Documentos",
    checked: false,
    condition: "",
  },
  {
    id: "doc-3",
    label: "Herramientas básicas",
    category: "Documentos",
    checked: false,
    condition: "",
  },
  {
    id: "doc-4",
    label: "Kit de seguridad",
    category: "Documentos",
    checked: false,
    condition: "",
  },
  {
    id: "doc-5",
    label: "Documentos del vehículo",
    category: "Documentos",
    checked: false,
    condition: "",
  },
];

const VehicleChecklistComponent: React.FC = () => {
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [appointment, setAppointment] = useState<AppointmentItem | null>(null);
  const [showAppointmentSelector, setShowAppointmentSelector] =
    useState<boolean>(true);
  const [checkType, setCheckType] = useState<"entrada" | "salida">("entrada");
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(
    INITIAL_CHECKLIST_ITEMS,
  );
  const [fuelLevel, setFuelLevel] = useState<number>(50);
  const [mileage, setMileage] = useState<string>("");
  const [generalNotes, setGeneralNotes] = useState<string>("");
  const [technicianName, setTechnicianName] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Simular carga de citas
  useEffect(() => {
    // Aquí llamarías a tu API para cargar las citas disponibles
    // const fetchAppointments = async () => {
    //   const response = await fetch('/api/appointments?status=ASIGNADA,PENDIENTE');
    //   const data = await response.json();
    //   setAppointments(data);
    // };
    // fetchAppointments();

    setAppointments(MOCK_APPOINTMENTS);
  }, []);

  const handleSelectAppointment = (selectedAppointment: AppointmentItem) => {
    setAppointment(selectedAppointment);
    setShowAppointmentSelector(false);
    // Reset checklist cuando cambias de cita
    setChecklistItems(INITIAL_CHECKLIST_ITEMS);
    setFuelLevel(50);
    setMileage("");
    setGeneralNotes("");
    setTechnicianName("");
  };

  const handleChangeAppointment = () => {
    setShowAppointmentSelector(true);
    setAppointment(null);
  };

  const handleCheckItem = (id: string) => {
    setChecklistItems((items) =>
      items.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item,
      ),
    );
  };

  const handleConditionChange = (
    id: string,
    condition: "bueno" | "regular" | "malo",
  ) => {
    setChecklistItems((items) =>
      items.map((item) =>
        item.id === id ? { ...item, condition, checked: true } : item,
      ),
    );
  };

  const handleNotesChange = (id: string, notes: string) => {
    setChecklistItems((items) =>
      items.map((item) => (item.id === id ? { ...item, notes } : item)),
    );
  };

  const handleSaveChecklist = async () => {
    setIsLoading(true);

    const checklistData: VehicleChecklist = {
      appointmentId: appointment?.id || 0,
      checkType,
      checklistItems,
      fuelLevel,
      mileage,
      generalNotes,
      technicianName,
      completedAt: new Date().toISOString(),
    };

    // Aquí llamarías a tu API para guardar el checklist
    // try {
    //   const response = await fetch('/api/checklists', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify(checklistData),
    //   });
    //   const result = await response.json();
    //   console.log('Checklist guardado:', result);
    // } catch (error) {
    //   console.error('Error al guardar:', error);
    // }

    console.log("Checklist guardado:", checklistData);

    setTimeout(() => {
      setIsLoading(false);
      alert("Checklist guardado exitosamente");
    }, 1000);
  };

  const handleExportPDF = () => {
    const printWindow = window.open("", "", "width=800,height=600");
    if (!printWindow) return;

    const conditionBadge = (condition: string) => {
      const colors = {
        bueno:
          "background: #dcfce7; color: #166534; padding: 4px 8px; border-radius: 4px; font-size: 12px;",
        regular:
          "background: #fef3c7; color: #92400e; padding: 4px 8px; border-radius: 4px; font-size: 12px;",
        malo: "background: #fee2e2; color: #991b1b; padding: 4px 8px; border-radius: 4px; font-size: 12px;",
      };
      return `<span style="${colors[condition as keyof typeof colors] || ""}">${condition.toUpperCase()}</span>`;
    };

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Checklist de ${checkType === "entrada" ? "Entrada" : "Salida"} - ${appointment?.clientName}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
            padding: 40px;
            color: #111827;
            line-height: 1.6;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #2563eb;
          }
          .header h1 {
            color: #1f2937;
            font-size: 28px;
            margin-bottom: 8px;
          }
          .header .subtitle {
            color: #6b7280;
            font-size: 14px;
          }
          .info-section {
            background: #f9fafb;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 25px;
          }
          .info-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
          }
          .info-item {
            display: flex;
            flex-direction: column;
          }
          .info-label {
            font-size: 11px;
            color: #6b7280;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 4px;
          }
          .info-value {
            font-size: 14px;
            color: #111827;
            font-weight: 600;
          }
          .general-info {
            background: #eff6ff;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 25px;
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 15px;
          }
          .category-section {
            margin-bottom: 25px;
          }
          .category-title {
            background: #2563eb;
            color: white;
            padding: 10px 15px;
            font-size: 16px;
            font-weight: 600;
            border-radius: 6px 6px 0 0;
          }
          .category-content {
            border: 1px solid #e5e7eb;
            border-top: none;
            border-radius: 0 0 6px 6px;
          }
          .checklist-item {
            padding: 12px 15px;
            border-bottom: 1px solid #e5e7eb;
            display: grid;
            grid-template-columns: 30px 1fr auto;
            gap: 12px;
            align-items: start;
          }
          .checklist-item:last-child {
            border-bottom: none;
          }
          .checkbox {
            width: 18px;
            height: 18px;
            border: 2px solid ${checklistItems.some((i) => i.checked) ? "#2563eb" : "#d1d5db"};
            border-radius: 4px;
            display: inline-block;
            position: relative;
            margin-top: 2px;
          }
          .checkbox.checked {
            background: #2563eb;
          }
          .checkbox.checked::after {
            content: "✓";
            color: white;
            position: absolute;
            top: -2px;
            left: 2px;
            font-size: 14px;
          }
          .item-label {
            font-size: 14px;
            color: #374151;
          }
          .item-notes {
            font-size: 12px;
            color: #6b7280;
            margin-top: 4px;
            font-style: italic;
          }
          .notes-section {
            background: #fefce8;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 25px;
          }
          .notes-title {
            font-size: 14px;
            font-weight: 600;
            color: #854d0e;
            margin-bottom: 8px;
          }
          .notes-content {
            font-size: 13px;
            color: #713f12;
            white-space: pre-wrap;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 12px;
          }
          .signature-section {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 40px;
            margin-top: 40px;
          }
          .signature-box {
            text-align: center;
          }
          .signature-line {
            border-top: 2px solid #111827;
            margin-bottom: 8px;
            padding-top: 60px;
          }
          .signature-label {
            font-size: 13px;
            color: #374151;
            font-weight: 600;
          }
          @media print {
            body { padding: 20px; }
            .category-section { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🚗 CHECKLIST DE ${checkType === "entrada" ? "ENTRADA" : "SALIDA"}</h1>
          <div class="subtitle">Taller Automotriz - Control de Vehículos</div>
        </div>

        <div class="info-section">
          <div class="info-grid">
            <div class="info-item">
              <div class="info-label">Cliente</div>
              <div class="info-value">${appointment?.clientName}</div>
              <div style="font-size: 12px; color: #6b7280;">ID: ${appointment?.clientId}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Vehículo</div>
              <div class="info-value">${appointment?.vehicleInfo}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Fecha y Hora</div>
              <div class="info-value">${appointment?.appointmentDate} - ${appointment?.appointmentTime}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Ubicación</div>
              <div class="info-value">${appointment?.location}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Teléfono</div>
              <div class="info-value">${appointment?.phoneNumber}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Servicio</div>
              <div class="info-value">${appointment?.details}</div>
            </div>
          </div>
        </div>

        <div class="general-info">
          <div class="info-item">
            <div class="info-label">Kilometraje</div>
            <div class="info-value">${mileage || "No especificado"} km</div>
          </div>
          <div class="info-item">
            <div class="info-label">Nivel de Combustible</div>
            <div class="info-value">${fuelLevel}%</div>
          </div>
          <div class="info-item">
            <div class="info-label">Técnico Responsable</div>
            <div class="info-value">${technicianName || "No asignado"}</div>
          </div>
        </div>

        ${Object.entries(groupedItems)
          .map(
            ([category, items]) => `
          <div class="category-section">
            <div class="category-title">${category}</div>
            <div class="category-content">
              ${items
                .map(
                  (item) => `
                <div class="checklist-item">
                  <div class="checkbox ${item.checked ? "checked" : ""}"></div>
                  <div>
                    <div class="item-label">${item.label}</div>
                    ${item.notes ? `<div class="item-notes">Observación: ${item.notes}</div>` : ""}
                  </div>
                  ${item.condition ? conditionBadge(item.condition) : '<span style="color: #9ca3af; font-size: 12px;">Sin evaluar</span>'}
                </div>
              `,
                )
                .join("")}
            </div>
          </div>
        `,
          )
          .join("")}

        ${
          generalNotes
            ? `
          <div class="notes-section">
            <div class="notes-title">📝 Observaciones Generales</div>
            <div class="notes-content">${generalNotes}</div>
          </div>
        `
            : ""
        }

        <div class="signature-section">
          <div class="signature-box">
            <div class="signature-line"></div>
            <div class="signature-label">Firma del Técnico</div>
          </div>
          <div class="signature-box">
            <div class="signature-line"></div>
            <div class="signature-label">Firma del Cliente</div>
          </div>
        </div>

        <div class="footer">
          <div>Documento generado el ${new Date().toLocaleString("es-ES")}</div>
          <div style="margin-top: 4px;">Checklist ID: ${appointment?.id || "N/A"} | Tipo: ${checkType.toUpperCase()}</div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();

    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const groupedItems = checklistItems.reduce(
    (acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<string, ChecklistItem[]>,
  );

  const completionPercentage = Math.round(
    (checklistItems.filter((item) => item.checked).length /
      checklistItems.length) *
      100,
  );

  // Pantalla de selección de cita
  if (showAppointmentSelector) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-semibold text-gray-900">
              Seleccionar Cita para Checklist
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Elige la cita del cliente para realizar el checklist de{" "}
              {checkType === "entrada" ? "entrada" : "salida"}
            </p>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Tipo de Checklist</CardTitle>
                <Select
                  value={checkType}
                  onValueChange={(value: "entrada" | "salida") =>
                    setCheckType(value)
                  }
                >
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="entrada">Check-In (Entrada)</SelectItem>
                    <SelectItem value="salida">Check-Out (Salida)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
          </Card>

          <div className="space-y-4">
            {appointments.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No hay citas disponibles</p>
                </CardContent>
              </Card>
            ) : (
              appointments.map((apt) => (
                <Card
                  key={apt.id}
                  className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-500"
                  onClick={() => handleSelectAppointment(apt)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {apt.clientName}
                          </h3>
                          <Badge
                            variant="secondary"
                            className={
                              apt.status === "ASIGNADA"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-amber-100 text-amber-800"
                            }
                          >
                            {apt.status}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                          <div className="flex items-center gap-2 text-gray-600">
                            <User className="h-4 w-4" />
                            <span>ID: {apt.clientId}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Phone className="h-4 w-4" />
                            <span>{apt.phoneNumber}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Car className="h-4 w-4" />
                            <span className="font-medium">
                              {apt.vehicleInfo}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {apt.appointmentDate} - {apt.appointmentTime}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <MapPin className="h-4 w-4" />
                            <span>{apt.location}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <FileText className="h-4 w-4" />
                            <span>{apt.details}</span>
                          </div>
                        </div>
                      </div>

                      <Button className="ml-4">Seleccionar</Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">
            Cargando información de la cita...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleChangeAppointment}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Cambiar Cita
            </Button>
            <div>
              <h1 className="text-3xl font-semibold text-gray-900">
                Checklist del Vehículo
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Registro de {checkType === "entrada" ? "entrada" : "salida"} del
                taller
              </p>
            </div>
          </div>

          <Select
            value={checkType}
            onValueChange={(value: "entrada" | "salida") => setCheckType(value)}
          >
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="entrada">Check-In (Entrada)</SelectItem>
              <SelectItem value="salida">Check-Out (Salida)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Información de la Cita */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="h-5 w-5" />
              Información de la Cita
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex items-start gap-3">
                <User className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Cliente</p>
                  <p className="font-medium text-gray-900">
                    {appointment.clientName}
                  </p>
                  <p className="text-xs text-gray-500">
                    ID: {appointment.clientId}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Car className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Vehículo</p>
                  <p className="font-medium text-gray-900">
                    {appointment.vehicleInfo}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Fecha y Hora</p>
                  <p className="font-medium text-gray-900">
                    {appointment.appointmentDate}
                  </p>
                  <p className="text-xs text-gray-500">
                    {appointment.appointmentTime}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Ubicación</p>
                  <p className="font-medium text-gray-900">
                    {appointment.location}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Teléfono</p>
                  <p className="font-medium text-gray-900">
                    {appointment.phoneNumber}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Servicio</p>
                  <p className="font-medium text-gray-900">
                    {appointment.details}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Progreso */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Progreso del Checklist
              </span>
              <span className="text-sm font-semibold text-blue-600">
                {completionPercentage}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
          </CardContent>
        </Card>

        {/* Información General del Vehículo */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Información General</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="mileage" className="text-sm font-medium">
                  Kilometraje Actual
                </Label>
                <Input
                  id="mileage"
                  type="number"
                  placeholder="Ej: 45000"
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value)}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="technician" className="text-sm font-medium">
                  Técnico Responsable
                </Label>
                <Input
                  id="technician"
                  type="text"
                  placeholder="Nombre del técnico"
                  value={technicianName}
                  onChange={(e) => setTechnicianName(e.target.value)}
                  className="mt-2"
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="fuel" className="text-sm font-medium">
                  Nivel de Combustible: {fuelLevel}%
                </Label>
                <input
                  id="fuel"
                  type="range"
                  min="0"
                  max="100"
                  value={fuelLevel}
                  onChange={(e) => setFuelLevel(Number(e.target.value))}
                  className="w-full mt-2 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Vacío</span>
                  <span>Medio</span>
                  <span>Lleno</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Checklist por Categorías */}
        {Object.entries(groupedItems).map(([category, items]) => (
          <Card key={category} className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">{category}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="border-b pb-4 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id={item.id}
                        checked={item.checked}
                        onCheckedChange={() => handleCheckItem(item.id)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <Label
                          htmlFor={item.id}
                          className="text-sm font-medium cursor-pointer"
                        >
                          {item.label}
                        </Label>

                        <div className="flex gap-2 mt-2">
                          <Button
                            size="sm"
                            variant={
                              item.condition === "bueno" ? "default" : "outline"
                            }
                            onClick={() =>
                              handleConditionChange(item.id, "bueno")
                            }
                            className={
                              item.condition === "bueno"
                                ? "bg-green-600 hover:bg-green-700"
                                : ""
                            }
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Bueno
                          </Button>
                          <Button
                            size="sm"
                            variant={
                              item.condition === "regular"
                                ? "default"
                                : "outline"
                            }
                            onClick={() =>
                              handleConditionChange(item.id, "regular")
                            }
                            className={
                              item.condition === "regular"
                                ? "bg-amber-600 hover:bg-amber-700"
                                : ""
                            }
                          >
                            <AlertCircle className="h-4 w-4 mr-1" />
                            Regular
                          </Button>
                          <Button
                            size="sm"
                            variant={
                              item.condition === "malo" ? "default" : "outline"
                            }
                            onClick={() =>
                              handleConditionChange(item.id, "malo")
                            }
                            className={
                              item.condition === "malo"
                                ? "bg-red-600 hover:bg-red-700"
                                : ""
                            }
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Malo
                          </Button>
                        </div>

                        {item.checked && (
                          <Input
                            placeholder="Agregar observaciones..."
                            value={item.notes || ""}
                            onChange={(e) =>
                              handleNotesChange(item.id, e.target.value)
                            }
                            className="mt-2"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Notas Generales */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Observaciones Generales</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Agregar observaciones generales sobre el estado del vehículo..."
              value={generalNotes}
              onChange={(e) => setGeneralNotes(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </CardContent>
        </Card>

        {/* Botones de Acción */}
        <div className="flex gap-4 justify-end pb-8">
          <Button variant="outline" className="gap-2" onClick={handleExportPDF}>
            <Download className="h-4 w-4" />
            Exportar PDF
          </Button>
          <Button
            onClick={handleSaveChecklist}
            disabled={isLoading}
            className="gap-2 bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Guardando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Guardar Checklist
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VehicleChecklistComponent;
