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
import { CheckCircle, CreditCard, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Tuitions() {
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [selectedTuition, setSelectedTuition] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data: tuitions, isLoading } = trpc.tuitions.list.useQuery();

  const createPaymentMutation = trpc.payments.create.useMutation({
    onSuccess: () => {
      utils.tuitions.list.invalidate();
      setPaymentOpen(false);
      setSelectedTuition(null);
      toast.success("Pagamento registrado com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao registrar pagamento: " + error.message);
    },
  });

  const handlePayment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const amount = parseFloat(formData.get("amount") as string) * 100; // Convert to cents
    
    createPaymentMutation.mutate({
      tuitionId: selectedTuition.tuition.id,
      amount: Math.round(amount),
      paymentMethod: formData.get("paymentMethod") as string,
      paymentDate: new Date(formData.get("paymentDate") as string),
      notes: formData.get("notes") as string || undefined,
    });
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(cents / 100);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: "bg-yellow-100 text-yellow-800",
      paid: "bg-green-100 text-green-800",
      overdue: "bg-red-100 text-red-800",
      cancelled: "bg-gray-100 text-gray-800",
    };
    const labels = {
      pending: "Pendente",
      paid: "Pago",
      overdue: "Atrasado",
      cancelled: "Cancelado",
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badges[status as keyof typeof badges]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const handleRegisterPayment = (tuition: any) => {
    setSelectedTuition(tuition);
    setPaymentOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestão Financeira</h1>
            <p className="text-gray-600 mt-1">Gerencie mensalidades e pagamentos</p>
          </div>
        </div>

        <Dialog open={paymentOpen} onOpenChange={(isOpen) => {
          setPaymentOpen(isOpen);
          if (!isOpen) setSelectedTuition(null);
        }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar Pagamento</DialogTitle>
            </DialogHeader>
            {selectedTuition && (
              <form onSubmit={handlePayment} className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Aluno:</span> {selectedTuition.student.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Turma:</span> {selectedTuition.class.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Valor:</span> {formatCurrency(selectedTuition.tuition.amount)}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Vencimento:</span> {formatDate(selectedTuition.tuition.dueDate)}
                  </p>
                </div>

                <div>
                  <Label htmlFor="amount">Valor Pago *</Label>
                  <Input
                    id="amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    defaultValue={(selectedTuition.tuition.amount / 100).toFixed(2)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="paymentMethod">Forma de Pagamento *</Label>
                  <Select name="paymentMethod" defaultValue="Dinheiro">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                      <SelectItem value="Cartão de Crédito">Cartão de Crédito</SelectItem>
                      <SelectItem value="Cartão de Débito">Cartão de Débito</SelectItem>
                      <SelectItem value="PIX">PIX</SelectItem>
                      <SelectItem value="Boleto">Boleto</SelectItem>
                      <SelectItem value="Transferência">Transferência</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="paymentDate">Data do Pagamento *</Label>
                  <Input
                    id="paymentDate"
                    name="paymentDate"
                    type="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Observações</Label>
                  <Input
                    id="notes"
                    name="notes"
                    placeholder="Observações sobre o pagamento"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setPaymentOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={createPaymentMutation.isPending}>
                    Registrar Pagamento
                  </Button>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="w-5 h-5 mr-2" />
              Mensalidades
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 bg-gray-200 animate-pulse rounded" />
                ))}
              </div>
            ) : tuitions && tuitions.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Aluno</TableHead>
                    <TableHead>Turma</TableHead>
                    <TableHead>Vencimento</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tuitions.map((item) => (
                    <TableRow key={item.tuition.id}>
                      <TableCell className="font-medium">{item.student.name}</TableCell>
                      <TableCell>{item.class.name}</TableCell>
                      <TableCell>{formatDate(item.tuition.dueDate)}</TableCell>
                      <TableCell className="font-semibold">{formatCurrency(item.tuition.amount)}</TableCell>
                      <TableCell>{getStatusBadge(item.tuition.status)}</TableCell>
                      <TableCell className="text-right">
                        {item.tuition.status === "pending" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRegisterPayment(item)}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Registrar Pagamento
                          </Button>
                        )}
                        {item.tuition.status === "paid" && (
                          <span className="text-sm text-green-600">
                            Pago em {item.tuition.paidDate ? formatDate(item.tuition.paidDate) : "-"}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12 text-gray-500">
                Nenhuma mensalidade cadastrada.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

