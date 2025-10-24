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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { Edit, Plus, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Parents() {
  const [open, setOpen] = useState(false);
  const [editingParent, setEditingParent] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data: parents, isLoading } = trpc.parents.list.useQuery();
  
  const createMutation = trpc.parents.create.useMutation({
    onSuccess: () => {
      utils.parents.list.invalidate();
      setOpen(false);
      toast.success("Responsável criado com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao criar responsável: " + error.message);
    },
  });

  const updateMutation = trpc.parents.update.useMutation({
    onSuccess: () => {
      utils.parents.list.invalidate();
      setOpen(false);
      setEditingParent(null);
      toast.success("Responsável atualizado com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao atualizar responsável: " + error.message);
    },
  });

  const deleteMutation = trpc.parents.delete.useMutation({
    onSuccess: () => {
      utils.parents.list.invalidate();
      toast.success("Responsável excluído com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao excluir responsável: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      cpf: formData.get("cpf") as string || undefined,
      rg: formData.get("rg") as string || undefined,
      phone: formData.get("phone") as string,
      email: formData.get("email") as string || undefined,
      address: formData.get("address") as string || undefined,
      relationship: formData.get("relationship") as string || undefined,
    };

    if (editingParent) {
      updateMutation.mutate({ id: editingParent.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (parent: any) => {
    setEditingParent(parent);
    setOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir este responsável?")) {
      deleteMutation.mutate({ id });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Pais e Responsáveis</h1>
            <p className="text-gray-600 mt-1">Gerencie os responsáveis pelos alunos</p>
          </div>
          <Dialog open={open} onOpenChange={(isOpen) => {
            setOpen(isOpen);
            if (!isOpen) setEditingParent(null);
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Novo Responsável
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingParent ? "Editar Responsável" : "Novo Responsável"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label htmlFor="name">Nome Completo *</Label>
                    <Input
                      id="name"
                      name="name"
                      defaultValue={editingParent?.name}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="cpf">CPF</Label>
                    <Input
                      id="cpf"
                      name="cpf"
                      defaultValue={editingParent?.cpf}
                      placeholder="000.000.000-00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="rg">RG</Label>
                    <Input
                      id="rg"
                      name="rg"
                      defaultValue={editingParent?.rg}
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Telefone *</Label>
                    <Input
                      id="phone"
                      name="phone"
                      defaultValue={editingParent?.phone}
                      placeholder="(00) 00000-0000"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      defaultValue={editingParent?.email}
                    />
                  </div>
                  <div>
                    <Label htmlFor="relationship">Parentesco</Label>
                    <Input
                      id="relationship"
                      name="relationship"
                      defaultValue={editingParent?.relationship}
                      placeholder="Pai, Mãe, Avô, etc."
                    />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="address">Endereço</Label>
                    <Input
                      id="address"
                      name="address"
                      defaultValue={editingParent?.address}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                    {editingParent ? "Atualizar" : "Criar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Lista de Responsáveis
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 bg-gray-200 animate-pulse rounded" />
                ))}
              </div>
            ) : parents && parents.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Parentesco</TableHead>
                    <TableHead>Telefone</TableHead>
                    <TableHead>E-mail</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parents.map((parent) => (
                    <TableRow key={parent.id}>
                      <TableCell className="font-medium">{parent.name}</TableCell>
                      <TableCell>{parent.relationship || "-"}</TableCell>
                      <TableCell>{parent.phone}</TableCell>
                      <TableCell>{parent.email || "-"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(parent)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(parent.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12 text-gray-500">
                Nenhum responsável cadastrado. Clique em "Novo Responsável" para começar.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

