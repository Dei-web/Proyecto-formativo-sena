"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  User,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
} from "lucide-react";

type AppointmentStatus = "ASIGNADA" | "COMPLETADA" | "PENDIENTE" | "CANCELADA";

type Appointment = {
  id: number;
  appointmentDate: Date;
  ubicacion: string;
  appointmentState: AppointmentStatus;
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
};

const StatusBadge = ({ status }: { status: AppointmentStatus }) => {
  const config = {
    ASIGNADA: {
      icon: CheckCircle2,
      className: "bg-blue-100 text-blue-800",
      label: "Asignada",
    },
    COMPLETADA: {
      icon: CheckCircle2,
      className: "bg-green-100 text-green-800",
      label: "Completada",
    },
    PENDIENTE: {
      icon: Clock,
      className: "bg-amber-100 text-amber-800",
      label: "Pendiente",
    },
    CANCELADA: {
      icon: AlertCircle,
      className: "bg-red-100 text-red-800",
      label: "Cancelada",
    },
  };
  const { icon: Icon, className, label } = config[status];
  return (
    <Badge variant="secondary" className={`gap-1 ${className}`}>
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
};

export default function AppointmentsCalendar() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<{
    year: number;
    month: number;
    day: number;
  } | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const monthNames = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];
  const dayNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

  // Cargar citas desde la API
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

      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      alert("Error al cargar las citas");
    } finally {
      setLoading(false);
    }
  };

  const appointmentsByDate = useMemo(() => {
    const grouped: Record<string, Appointment[]> = {};

    appointments.forEach((apt) => {
      const date = new Date(apt.appointmentDate);
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

      if (!grouped[dateKey]) grouped[dateKey] = [];
      grouped[dateKey].push(apt);
    });

    // Ordenar por hora
    Object.keys(grouped).forEach((date) => {
      grouped[date].sort((a, b) => {
        const timeA = new Date(a.appointmentDate).getTime();
        const timeB = new Date(b.appointmentDate).getTime();
        return timeA - timeB;
      });
    });

    return grouped;
  }, [appointments]);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    return {
      daysInMonth: lastDay.getDate(),
      startingDayOfWeek: firstDay.getDay(),
    };
  };

  const formatDateKey = (year: number, month: number, day: number) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);

  const handleDayClick = (day: number) => {
    setSelectedDate({
      year: currentDate.getFullYear(),
      month: currentDate.getMonth(),
      day,
    });
    setIsDialogOpen(true);
  };

  const handleToggleComplete = async (appointmentId: number) => {
    const appointment = appointments.find((apt) => apt.id === appointmentId);
    if (!appointment) return;

    const newStatus: AppointmentStatus =
      appointment.appointmentState === "COMPLETADA" ? "ASIGNADA" : "COMPLETADA";

    try {
      const response = await fetch(
        `/backend/api/protected/appointment?id=${appointmentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            appointmentState: newStatus,
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Error al actualizar la cita");
      }

      // Actualizar el estado local
      setAppointments((prev) =>
        prev.map((apt) =>
          apt.id === appointmentId
            ? { ...apt, appointmentState: newStatus }
            : apt,
        ),
      );
    } catch (error) {
      console.error("Error updating appointment:", error);
      alert("Error al actualizar la cita");
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderCalendarDays = () => {
    const days: React.ReactNode[] = [];

    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(
        <div key={`empty-${i}`} className="h-24 border border-gray-200" />,
      );
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = formatDateKey(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        day,
      );
      const dayAppointments = appointmentsByDate[dateKey] || [];
      const isToday =
        new Date().toDateString() ===
        new Date(
          currentDate.getFullYear(),
          currentDate.getMonth(),
          day,
        ).toDateString();

      days.push(
        <div
          key={day}
          onClick={() => handleDayClick(day)}
          className={`h-24 border border-gray-200 p-2 cursor-pointer hover:bg-gray-50 transition-colors ${isToday ? "bg-blue-50 border-blue-300" : ""}`}
        >
          <div
            className={`font-semibold mb-1 ${isToday ? "text-blue-600" : ""}`}
          >
            {day}
          </div>
          <div className="space-y-1 overflow-hidden">
            {dayAppointments.slice(0, 2).map((apt) => (
              <div
                key={apt.id}
                className={`text-xs px-2 py-1 rounded truncate ${
                  apt.appointmentState === "COMPLETADA"
                    ? "bg-green-100 text-green-800"
                    : apt.appointmentState === "ASIGNADA"
                      ? "bg-blue-100 text-blue-800"
                      : apt.appointmentState === "PENDIENTE"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-red-100 text-red-800"
                }`}
              >
                {formatTime(apt.appointmentDate)} - {apt.author.fullName}
              </div>
            ))}
            {dayAppointments.length > 2 && (
              <div className="text-xs text-gray-500">
                +{dayAppointments.length - 2} más
              </div>
            )}
          </div>
        </div>,
      );
    }
    return days;
  };

  const selectedDateKey = selectedDate
    ? formatDateKey(selectedDate.year, selectedDate.month, selectedDate.day)
    : null;
  const selectedDateAppointments = selectedDateKey
    ? appointmentsByDate[selectedDateKey] || []
    : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-gray-600">Cargando citas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-semibold text-gray-900">
            Calendario de Citas
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Visualiza y gestiona las citas programadas
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  setCurrentDate(
                    (prev) =>
                      new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
                  )
                }
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <CardTitle className="text-2xl">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </CardTitle>
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  setCurrentDate(
                    (prev) =>
                      new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
                  )
                }
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-0 mb-2">
              {dayNames.map((day) => (
                <div
                  key={day}
                  className="text-center font-semibold py-2 bg-gray-100 border border-gray-200"
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-0">{renderCalendarDays()}</div>
          </CardContent>
        </Card>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedDate
                  ? `${selectedDate.day} de ${monthNames[selectedDate.month]} ${selectedDate.year}`
                  : "Selecciona una fecha"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {selectedDateAppointments.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">
                    No hay citas programadas para este día
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDateAppointments.map((apt) => (
                    <Card
                      key={apt.id}
                      className={
                        apt.appointmentState === "COMPLETADA"
                          ? "opacity-75"
                          : ""
                      }
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="text-lg font-semibold text-blue-600">
                              {formatTime(apt.appointmentDate)}
                            </div>
                            <StatusBadge status={apt.appointmentState} />
                          </div>
                          <Button
                            variant={
                              apt.appointmentState === "COMPLETADA"
                                ? "outline"
                                : "default"
                            }
                            size="sm"
                            onClick={() => handleToggleComplete(apt.id)}
                            disabled={apt.appointmentState === "CANCELADA"}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            {apt.appointmentState === "COMPLETADA"
                              ? "Completada"
                              : "Marcar Completa"}
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                          <div className="flex items-start gap-2">
                            <User className="h-4 w-4 text-gray-400 mt-0.5" />
                            <div>
                              <div className="font-medium">
                                {apt.author.fullName} {apt.author.fullSurname}
                              </div>
                              <div className="text-gray-500 text-xs">
                                ID: {apt.author.identified}
                              </div>
                            </div>
                          </div>
                          {apt.employedAuthor && (
                            <div className="flex items-start gap-2">
                              <User className="h-4 w-4 text-gray-400 mt-0.5" />
                              <div>
                                <div className="text-gray-700">
                                  {apt.employedAuthor.name}
                                </div>
                                <div className="text-gray-500 text-xs">
                                  {apt.employedAuthor.role}
                                </div>
                              </div>
                            </div>
                          )}
                          <div className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                            <div className="text-gray-700">{apt.ubicacion}</div>
                          </div>
                        </div>
                        {apt.details && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <div className="text-sm text-gray-600">
                              <span className="font-medium">Detalles:</span>{" "}
                              {apt.details}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
