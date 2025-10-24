import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { BookOpen, Edit, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Classes() {
  const [open, setOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data: classes, isLoading } = trpc.classes.list.useQuery();

  const createMutation = trpc.classes.create.useMutation({
    onSuccess: () => {
      utils.classes.list.invalidate();
      setOpen(false);
      toast.success("Turma criada com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao criar turma: " + error.message);
    },
  });

  const updateMutation = trpc.classes.update.useMutation({
    onSuccess: () => {
      utils.classes.list.invalidate();
      setOpen(false);
      setEditingClass(null);
      toast.success("Turma atualizada com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao atualizar turma: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      grade: formData.get("grade") as string,
      shift: formData.get("shift") as "morning" | "afternoon" | "evening" | "fulltime",
      year: parseInt(formData.get("year") as string),
      capacity: parseInt(formData.get("capacity") as string),
      status: formData.get("status") as "active" | "inactive",
    };

    if (editingClass) {
      updateMutation.mutate({ id: editingClass.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (classItem: any) => {
    setEditingClass(classItem);
    setOpen(true);
  };

  const getShiftLabel = (shift: string) => {
    const labels = {
      morning: "Manhã",
      afternoon: "Tarde",
      evening: "Noite",
      fulltime: "Integral",
    };
    return labels[shift as keyof typeof labels];
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      active: "bg-green-100 text-green-800",
      inactive: "bg-gray-100 text-gray-800",
    };
    const labels = {
      active: "Ativa",
      inactive: "Inativa",
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badges[status as keyof typeof badges]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Turmas</h1>
            <p className="text-gray-600 mt-1">Gerencie as turmas da escola</p>
          </div>
          <Dialog open={open} onOpenChange={(isOpen) => {
            setOpen(isOpen);
            if (!isOpen) setEditingClass(null);
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Nova Turma
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingClass ? "Editar Turma" : "Nova Turma"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label htmlFor="name">Nome da Turma *</Label>
                    <Input
                      id="name"
                      name="name"
                      defaultValue={editingClass?.name}
                      placeholder="Ex: 1º Ano A"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="grade">Série/Ano *</Label>
                    <Input
                      id="grade"
                      name="grade"
                      defaultValue={editingClass?.grade}
                      placeholder="Ex: 1º Ano"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="year">Ano Letivo *</Label>
                    <Input
                      id="year"
                      name="year"
                      type="number"
                      defaultValue={editingClass?.year || new Date().getFullYear()}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="shift">Turno *</Label>
                    <Select name="shift" defaultValue={editingClass?.shift || "morning"}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="morning">Manhã</SelectItem>
                        <SelectItem value="afternoon">Tarde</SelectItem>
                        <SelectItem value="evening">Noite</SelectItem>
                        <SelectItem value="fulltime">Integral</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="capacity">Capacidade *</Label>
                    <Input
                      id="capacity"
                      name="capacity"
                      type="number"
                      defaultValue={editingClass?.capacity || 30}
                      required
                    />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="status">Status</Label>
                    <Select name="status" defaultValue={editingClass?.status || "active"}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Ativa</SelectItem>
                        <SelectItem value="inactive">Inativa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                    {editingClass ? "Atualizar" : "Criar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BookOpen className="w-5 h-5 mr-2" />
              Lista de Turmas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 bg-gray-200 animate-pulse rounded" />
                ))}
              </div>
            ) : classes && classes.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Série/Ano</TableHead>
                    <TableHead>Turno</TableHead>
                    <TableHead>Ano Letivo</TableHead>
                    <TableHead>Capacidade</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {classes.map((classItem) => (
                    <TableRow key={classItem.id}>
                      <TableCell className="font-medium">{classItem.name}</TableCell>
                      <TableCell>{classItem.grade}</TableCell>
                      <TableCell>{getShiftLabel(classItem.shift)}</TableCell>
                      <TableCell>{classItem.year}</TableCell>
                      <TableCell>{classItem.capacity} alunos</TableCell>
                      <TableCell>{getStatusBadge(classItem.status)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(classItem)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12 text-gray-500">
                Nenhuma turma cadastrada. Clique em "Nova Turma" para começar.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

