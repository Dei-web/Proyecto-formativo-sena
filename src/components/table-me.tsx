"use client";

import React, { useState, useMemo, useEffect } from "react";
import * as XLSX from "xlsx";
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
  GripVertical,
  Search,
  Download,
  Tag,
  Pencil,
  Trash2,
  Loader2,
  RefreshCw,
} from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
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

interface Category {
  id: number;
  name: string;
  description: string;
  createAt: string;
}

interface InventoryItem {
  id: number;
  name: string;
  stock: number;
  category: string;
  price: number;
  brand_piece: string;
  description?: string;
  createAt?: string;
}

const API_BASE_URL = "http://localhost:3000/backend/api/protected";

interface StockIndicatorProps {
  stock: number;
}

const StockIndicator: React.FC<StockIndicatorProps> = ({ stock }) => {
  if (stock < 10) {
    return (
      <Badge variant="destructive" className="gap-1.5">
        <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
        {stock} unid.
      </Badge>
    );
  }

  if (stock < 20) {
    return (
      <Badge
        variant="destructive"
        className="gap-1.5 bg-amber-100 text-amber-800 hover:bg-amber-100"
      >
        <Clock className="h-3.5 w-3.5 flex-shrink-0" />
        {stock} unid.
      </Badge>
    );
  }

  return (
    <Badge
      variant="secondary"
      className="gap-1.5 bg-green-100 text-green-800 hover:bg-green-100"
    >
      <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" />
      {stock} unid.
    </Badge>
  );
};

interface TableRowProps {
  item: InventoryItem;
  isSelected: boolean;
  onToggleSelect: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  className?: string;
}

const TableRow: React.FC<TableRowProps> = ({
  item,
  isSelected,
  onToggleSelect,
  onEdit,
  onDelete,
  className = "",
}) => {
  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", { day: "2-digit", month: "short" });
  };

  return (
    <tr
      className={`border-b border-gray-200 transition-colors hover:bg-gray-50 ${isSelected ? "bg-blue-50" : ""} ${className}`}
    >
      <td className="px-4 py-3">
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => onToggleSelect(item.id)}
          aria-label={`Select ${item.name}`}
        />
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <GripVertical className="h-4 w-4 flex-shrink-0 text-gray-300" />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-900">
              {item.name}
            </span>
            {item.description && (
              <span className="text-xs text-gray-500">{item.description}</span>
            )}
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <Badge variant="outline" className="text-xs">
          {item.category}
        </Badge>
      </td>
      <td className="px-4 py-3">
        <StockIndicator stock={item.stock} />
      </td>
      <td className="px-4 py-3">
        <span className="text-sm font-semibold text-gray-900">
          ${item.price.toLocaleString()}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className="text-sm text-gray-600">{item.brand_piece}</span>
      </td>
      <td className="px-4 py-3">
        <span className="text-sm text-gray-500">
          {formatDate(item.createAt)}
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
            <DropdownMenuItem onClick={() => onEdit(item.id)}>
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(item.id)}
              className="text-red-600 focus:text-red-600"
            >
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  );
};

interface ProductFormValues {
  name: string;
  stock: number;
  category: string;
  categoryId: number;
  price: number;
  brand_piece: string;
  description?: string;
}

interface ProductModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (item: ProductFormValues) => void;
  item?: InventoryItem | null;
  categories: Category[];
  loading: boolean;
}

const ProductModal: React.FC<ProductModalProps> = ({
  open,
  onClose,
  onSave,
  item,
  categories,
  loading,
}) => {
  const [form, setForm] = useState<ProductFormValues>({
    name: "",
    stock: 0,
    category: "",
    categoryId: 0,
    price: 0,
    brand_piece: "",
    description: "",
  });

  React.useEffect(() => {
    if (item) {
      // Buscar el ID de la categoría por nombre
      const cat = categories.find((c) => c.name === item.category);
      setForm({
        name: item.name,
        stock: item.stock,
        category: item.category,
        categoryId: cat?.id || 0,
        price: item.price,
        brand_piece: item.brand_piece || "",
        description: item.description || "",
      });
    } else {
      setForm({
        name: "",
        stock: 0,
        category: "",
        categoryId: 0,
        price: 0,
        brand_piece: "",
        description: "",
      });
    }
  }, [item, categories]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    if (name === "price") {
      const numericValue = value.replace(/\D/g, "");
      setForm((prev) => ({
        ...prev,
        price: numericValue ? Number(numericValue) : 0,
      }));
    } else if (name === "stock") {
      setForm((prev) => ({
        ...prev,
        stock: Number(value),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: String(value),
      }));
    }
  };

  const formatPrice = (price: number) => {
    if (!price) return "";
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {item ? "Editar Producto" : "Agregar Producto"}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div>
            <Label>Nombre*</Label>
            <Input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ej: Filtro de aire"
            />
          </div>
          <div>
            <Label>Descripción</Label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Descripción del producto..."
              rows={2}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>
          <div>
            <Label>Categoría*</Label>
            <Select
              value={form.categoryId.toString()}
              onValueChange={(value) => {
                const selectedCat = categories.find(
                  (c) => c.id === Number(value),
                );
                setForm((prev) => ({
                  ...prev,
                  categoryId: Number(value),
                  category: selectedCat?.name || "",
                }));
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id.toString()}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Stock*</Label>
              <Input
                name="stock"
                type="number"
                value={form.stock}
                onChange={handleChange}
                min="0"
              />
            </div>
            <div>
              <Label>Precio*</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  $
                </span>
                <Input
                  name="price"
                  type="text"
                  value={form.price ? formatPrice(form.price) : ""}
                  onChange={handleChange}
                  placeholder="0"
                  className="pl-7"
                />
              </div>
            </div>
          </div>
          <div>
            <Label>Marca*</Label>
            <Input
              name="brand_piece"
              value={form.brand_piece}
              onChange={handleChange}
              placeholder="Ej: Bosch"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button
            onClick={() => onSave(form)}
            disabled={
              loading || !form.name || !form.categoryId || !form.brand_piece
            }
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              "Guardar"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface CategoryModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (name: string, description: string) => void;
  category?: Category | null;
  loading: boolean;
}

const CategoryModal: React.FC<CategoryModalProps> = ({
  open,
  onClose,
  onSave,
  category,
  loading,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (category) {
      setName(category.name);
      setDescription(category.description);
    } else {
      setName("");
      setDescription("");
    }
  }, [category]);

  const handleSave = () => {
    if (name.trim()) {
      onSave(name, description);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>
            {category ? "Editar Categoría" : "Nueva Categoría"}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div>
            <Label>Nombre*</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Frenos"
            />
          </div>
          <div>
            <Label>Descripción</Label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripción de la categoría..."
              rows={3}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!name.trim() || loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              `${category ? "Actualizar" : "Crear"} Categoría`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface CategoryManagerProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  onEdit: (category: Category) => void;
  onDelete: (id: number) => void;
  loading: boolean;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({
  open,
  onClose,
  categories,
  onEdit,
  onDelete,
  loading,
}) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Gestionar Categorías</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No hay categorías creadas
            </div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">
                      {category.name}
                    </h4>
                    <p className="text-sm text-gray-500">
                      {category.description || "Sin descripción"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(category)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(category.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={onClose}>Cerrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const InventoryTable: React.FC = () => {
  const [data, setData] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<number | null>(null);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);

  useEffect(() => {
    fetchCategories();
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/inventory`);
      if (!response.ok) throw new Error("Error al cargar inventario");
      const items = await response.json();

      const transformedItems = items.map((item: any) => ({
        id: item.id,
        name: item.name,
        stock: item.stock,
        category: item.pieceCategory?.name || "Sin categoría",
        price: Number(item.price) || 0,
        brand_piece: item.brand_piece,
        description: item.description,
      }));

      setData(transformedItems);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/category`);
      if (!response.ok) throw new Error("Error al cargar categorías");
      const cats = await response.json();
      setCategories(cats);
    } catch (err) {
      console.error("Error cargando categorías:", err);
    }
  };

  const createInventoryItem = async (item: ProductFormValues) => {
    setLoading(true);
    setError(null);
    try {
      // Preparar el payload según lo que espera el backend
      const payload = {
        name: item.name,
        stock: item.stock,
        price: item.price,
        brand_piece: item.brand_piece,
        description: item.description || "",
        categoryId: item.categoryId, // Enviar el ID en lugar del nombre
      };

      const response = await fetch(`${API_BASE_URL}/inventory`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Error al crear producto");
      }

      await fetchInventory();
      setModalOpen(false);
      setEditingItem(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const updateInventoryItem = async (item: ProductFormValues) => {
    if (!editingItem) return;

    setLoading(true);
    setError(null);
    try {
      // Preparar el payload según lo que espera el backend
      const payload = {
        name: item.name,
        stock: item.stock,
        price: item.price,
        brand_piece: item.brand_piece,
        description: item.description || "",
        categoryId: item.categoryId, // Enviar el ID en lugar del nombre
      };

      const response = await fetch(
        `${API_BASE_URL}/inventory/${editingItem.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Error al actualizar producto");
      }

      await fetchInventory();
      setModalOpen(false);
      setEditingItem(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const deleteInventoryItem = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/inventory/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Error al eliminar producto");

      await fetchInventory();
      setDeleteConfirmOpen(false);
      setItemToDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const createCategory = async (name: string, description: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/category`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, description }),
      });

      if (!response.ok) throw new Error("Error al crear categoría");

      await fetchCategories();
      setCategoryModalOpen(false);
      setEditingCategory(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const updateCategory = async (name: string, description: string) => {
    if (!editingCategory) return;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `${API_BASE_URL}/category/${editingCategory.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name, description }),
        },
      );

      if (!response.ok) throw new Error("Error al actualizar categoría");

      await fetchCategories();
      setCategoryModalOpen(false);
      setEditingCategory(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/category/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Error al eliminar categoría");

      await fetchCategories();
      setDeleteConfirmOpen(false);
      setCategoryToDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProduct = (item: ProductFormValues) => {
    if (editingItem) {
      updateInventoryItem(item);
    } else {
      createInventoryItem(item);
    }
  };

  const handleSaveCategory = (name: string, description: string) => {
    if (editingCategory) {
      updateCategory(name, description);
    } else {
      createCategory(name, description);
    }
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryModalOpen(true);
    setCategoryManagerOpen(false);
  };

  const handleDeleteCategory = (id: number) => {
    setCategoryToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesSearch =
        searchTerm === "" ||
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.brand_piece.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        filterCategory === "all" || item.category === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [data, searchTerm, filterCategory]);

  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage,
  );

  const handleEdit = (id: number) => {
    const item = data.find((item) => item.id === id);
    if (item) {
      setEditingItem(item);
      setModalOpen(true);
    }
  };

  const handleDelete = (id: number) => {
    setItemToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingItem(null);
  };

  const handleCloseCategoryModal = () => {
    setCategoryModalOpen(false);
    setEditingCategory(null);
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

  const handleExportExcel = () => {
    const exportData = filteredData.map((item) => ({
      Producto: item.name,
      Descripción: item.description || "",
      Categoría: item.category,
      Stock: item.stock,
      Precio: item.price,
      Marca: item.brand_piece,
      Fecha: item.createAt ? new Date(item.createAt).toLocaleDateString() : "",
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Inventario");

    const colWidths = [
      { wch: 30 },
      { wch: 40 },
      { wch: 15 },
      { wch: 10 },
      { wch: 12 },
      { wch: 20 },
      { wch: 12 },
    ];
    ws["!cols"] = colWidths;

    const fecha = new Date().toISOString().split("T")[0];
    XLSX.writeFile(wb, `inventario_${fecha}.xlsx`);
  };

  return (
    <div className="w-full min-h-screen bg-white p-8">
      <div className="mx-auto max-w-7xl">
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">Inventario</h1>
            <p className="mt-1 text-sm text-gray-500">
              Gestiona tu stock de repuestos - {data.length} productos
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                fetchInventory();
                fetchCategories();
              }}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button
              onClick={() => setCategoryManagerOpen(true)}
              variant="outline"
            >
              <Tag className="h-4 w-4 mr-2" />
              Gestionar Categorías
            </Button>
            <Button
              onClick={() => {
                setEditingCategory(null);
                setCategoryModalOpen(true);
              }}
              variant="outline"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nueva Categoría
            </Button>
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Producto
            </Button>
            <Button variant="outline" onClick={handleExportExcel}>
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>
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
                    placeholder="Buscar producto o proveedor..."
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
                  Categoría
                </label>
                <Select
                  value={filterCategory}
                  onValueChange={(value) => {
                    setFilterCategory(value);
                    setCurrentPage(0);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todas las categorías" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las categorías</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.name}>
                        {category.name}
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
                    setFilterCategory("all");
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

        {loading && !modalOpen && !categoryModalOpen ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        ) : (
          <>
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
                        Producto
                      </span>
                    </th>
                    <th className="px-4 py-3 text-left">
                      <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                        Categoría
                      </span>
                    </th>
                    <th className="px-4 py-3 text-left">
                      <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                        Stock
                      </span>
                    </th>
                    <th className="px-4 py-3 text-left">
                      <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                        Precio
                      </span>
                    </th>
                    <th className="px-4 py-3 text-left">
                      <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                        marca
                      </span>
                    </th>
                    {/* <th className="px-4 py-3 text-left"> */}
                    {/*   <span className="text-xs font-semibold uppercase text-gray-600"> */}
                    {/*     Fecha */}
                    {/*   </span> */}
                    {/* </th> */}
                    <th className="px-4 py-3 text-right">
                      <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                        Acciones
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-12 text-center text-gray-500"
                      >
                        No hay productos en el inventario
                      </td>
                    </tr>
                  ) : (
                    paginatedData.map((item) => (
                      <TableRow
                        key={item.id}
                        item={item}
                        isSelected={selected.has(item.id)}
                        onToggleSelect={handleToggleSelect}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <span className="text-sm text-gray-600">
                {selected.size} de {data.length} seleccionados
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
                  {currentPage + 1} de {totalPages || 1}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages - 1 || totalPages === 0}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(totalPages - 1)}
                  disabled={currentPage === totalPages - 1 || totalPages === 0}
                >
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      <ProductModal
        open={modalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveProduct}
        item={editingItem}
        categories={categories}
        loading={loading}
      />

      <CategoryModal
        open={categoryModalOpen}
        onClose={handleCloseCategoryModal}
        onSave={handleSaveCategory}
        category={editingCategory}
        loading={loading}
      />

      <CategoryManager
        open={categoryManagerOpen}
        onClose={() => setCategoryManagerOpen(false)}
        categories={categories}
        onEdit={handleEditCategory}
        onDelete={handleDeleteCategory}
        loading={loading}
      />

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              {categoryToDelete
                ? "Esta acción eliminará la categoría permanentemente. Los productos con esta categoría podrían quedar sin asignar."
                : "Esta acción eliminará el producto permanentemente del inventario."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (categoryToDelete) {
                  deleteCategory(categoryToDelete);
                } else if (itemToDelete) {
                  deleteInventoryItem(itemToDelete);
                }
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default InventoryTable;
