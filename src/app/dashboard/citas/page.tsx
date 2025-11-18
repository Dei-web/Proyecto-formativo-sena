"use client";
import React, { useState } from "react";
import Calendar from "@/components/calendar";
import { SiteHeader } from "@/components/site-header";
import AppointmentsTable from "@/components/table-test";
import ClientVehicleManager from "@/components/client-vehiculo";
import { SidebarInset } from "@/components/ui/sidebar";
import { RoleGuard } from "@/components/RoleGuard";

export default function Page() {
  const [activeTab, setActiveTab] = useState<
    "calendar" | "other" | "clientes" | "autos"
  >("calendar");

  return (
    <SidebarInset>
      <SiteHeader />
      <div className="flex flex-1 flex-col">
        {/* 🔹 Tabs */}
        <div className="flex border-b border-gray-300 px-4">
          <button
            className={`py-2 px-4 ${
              activeTab === "calendar"
                ? "border-b-2 border-blue-500 font-semibold"
                : ""
            }`}
            onClick={() => setActiveTab("calendar")}
          >
            Calendario
          </button>

          <button
            className={`py-2 px-4 ${
              activeTab === "other"
                ? "border-b-2 border-blue-500 font-semibold"
                : ""
            }`}
            onClick={() => setActiveTab("other")}
          >
            Table
          </button>

          <button
            className={`py-2 px-4 ${
              activeTab === "clientes"
                ? "border-b-2 border-blue-500 font-semibold"
                : ""
            }`}
            onClick={() => setActiveTab("clientes")}
          >
            Clientes
          </button>

          <button
            className={`py-2 px-4 ${
              activeTab === "autos"
                ? "border-b-2 border-blue-500 font-semibold"
                : ""
            }`}
            onClick={() => setActiveTab("autos")}
          >
            Autos
          </button>
        </div>

        <div className="@container/main flex flex-1 flex-col gap-2 p-4">
          {activeTab === "calendar" && (
            <div className="px-4 lg:px-2">
              <Calendar />
            </div>
          )}

          {activeTab === "other" && (
            <div className="px-4 lg:px-2">
              <RoleGuard allowedRoles={["ADMINISTRADOR"]}>
                <AppointmentsTable />
              </RoleGuard>
            </div>
          )}

          {activeTab === "clientes" && (
            <div className="px-4 lg:px-2">
              <ClientVehicleManager />
            </div>
          )}

          {activeTab === "autos" && (
            <div className="px-4 lg:px-2">
              {/* Aquí irá el componente de Autos */}
              <h2 className="text-xl font-semibold">Sección Autos</h2>
            </div>
          )}
        </div>
      </div>
    </SidebarInset>
  );
}
