import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Calendar } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Attendance() {
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<number | null>(null);
  const utils = trpc.useUtils();

  const { data: enrollments } = trpc.enrollments.list.useQuery();
  const { data: subjects } = trpc.subjects.list.useQuery();
  const { data: attendances, isLoading: loadingAttendances } = trpc.attendances.getByEnrollmentId.useQuery(
    { enrollmentId: selectedEnrollmentId! },
    { enabled: !!selectedEnrollmentId }
  );

  const createAttendanceMutation = trpc.attendances.create.useMutation({
    onSuccess: () => {
      utils.attendances.getByEnrollmentId.invalidate();
      toast.success("Frequência registrada com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao registrar frequência: " + error.message);
    },
  });

  const handleAttendanceSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedEnrollmentId) return;

    const formData = new FormData(e.currentTarget);
    const data = {
      enrollmentId: selectedEnrollmentId,
      subjectId: parseInt(formData.get("subjectId") as string),
      date: new Date(formData.get("date") as string),
      status: formData.get("status") as "present" | "absent" | "late" | "excused",
      comments: formData.get("comments") as string || undefined,
    };

    createAttendanceMutation.mutate(data);
    e.currentTarget.reset();
  };

  const selectedEnrollment = enrollments?.find(
    (e) => e.enrollment.id === selectedEnrollmentId
  );

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      present: "bg-green-100 text-green-800",
      absent: "bg-red-100 text-red-800",
      late: "bg-yellow-100 text-yellow-800",
      excused: "bg-blue-100 text-blue-800",
    };
    const labels = {
      present: "Presente",
      absent: "Falta",
      late: "Atrasado",
      excused: "Justificado",
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badges[status as keyof typeof badges]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const calculateAttendanceRate = () => {
    if (!attendances || attendances.length === 0) return "0";
    const presentCount = attendances.filter(
      (a) => a.attendance.status === "present" || a.attendance.status === "late"
    ).length;
    return ((presentCount / attendances.length) * 100).toFixed(1);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Controle de Frequência</h1>
          <p className="text-gray-600 mt-1">Registre e acompanhe a frequência dos alunos</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Selecionar Aluno</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-w-md">
              <Label htmlFor="enrollment">Aluno/Matrícula</Label>
              <Select
                value={selectedEnrollmentId?.toString()}
                onValueChange={(value) => setSelectedEnrollmentId(parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um aluno" />
                </SelectTrigger>
                <SelectContent>
                  {enrollments?.map((item) => (
                    <SelectItem key={item.enrollment.id} value={item.enrollment.id.toString()}>
                      {item.student.name} - {item.class.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {selectedEnrollmentId && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Registrar Frequência</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAttendanceSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div>
                    <Label htmlFor="subjectId">Disciplina *</Label>
                    <Select name="subjectId" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {subjects?.map((subject) => (
                          <SelectItem key={subject.id} value={subject.id.toString()}>
                            {subject.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="date">Data *</Label>
                    <Input
                      id="date"
                      name="date"
                      type="date"
                      defaultValue={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="status">Status *</Label>
                    <Select name="status" defaultValue="present">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="present">Presente</SelectItem>
                        <SelectItem value="absent">Falta</SelectItem>
                        <SelectItem value="late">Atrasado</SelectItem>
                        <SelectItem value="excused">Justificado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="comments">Observações</Label>
                    <Input
                      id="comments"
                      name="comments"
                      placeholder="Opcional"
                    />
                  </div>

                  <div className="flex items-end">
                    <Button type="submit" className="w-full" disabled={createAttendanceMutation.isPending}>
                      Registrar
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Taxa de Presença
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">
                    {calculateAttendanceRate()}%
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Total de Registros
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">
                    {attendances?.length || 0}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Faltas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-red-600">
                    {attendances?.filter((a) => a.attendance.status === "absent").length || 0}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Histórico de Frequência - {selectedEnrollment?.student.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingAttendances ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-12 bg-gray-200 animate-pulse rounded" />
                    ))}
                  </div>
                ) : attendances && attendances.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Disciplina</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Observações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {attendances.map((item) => (
                        <TableRow key={item.attendance.id}>
                          <TableCell>{formatDate(item.attendance.date)}</TableCell>
                          <TableCell className="font-medium">{item.subject.name}</TableCell>
                          <TableCell>{getStatusBadge(item.attendance.status)}</TableCell>
                          <TableCell className="text-gray-600">
                            {item.attendance.comments || "-"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    Nenhum registro de frequência para este aluno.
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

