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
import { FileText } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Grades() {
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<number | null>(null);
  const utils = trpc.useUtils();

  const { data: enrollments } = trpc.enrollments.list.useQuery();
  const { data: subjects } = trpc.subjects.list.useQuery();
  const { data: grades, isLoading: loadingGrades } = trpc.grades.getByEnrollmentId.useQuery(
    { enrollmentId: selectedEnrollmentId! },
    { enabled: !!selectedEnrollmentId }
  );

  const createGradeMutation = trpc.grades.create.useMutation({
    onSuccess: () => {
      utils.grades.getByEnrollmentId.invalidate();
      toast.success("Nota cadastrada com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao cadastrar nota: " + error.message);
    },
  });

  const handleGradeSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedEnrollmentId) return;

    const formData = new FormData(e.currentTarget);
    const data = {
      enrollmentId: selectedEnrollmentId,
      subjectId: parseInt(formData.get("subjectId") as string),
      quarter: parseInt(formData.get("quarter") as string),
      grade: parseInt(formData.get("grade") as string),
      maxGrade: 100,
      comments: formData.get("comments") as string || undefined,
    };

    createGradeMutation.mutate(data);
    e.currentTarget.reset();
  };

  const selectedEnrollment = enrollments?.find(
    (e) => e.enrollment.id === selectedEnrollmentId
  );

  const calculateAverage = (subjectGrades: any[]) => {
    if (subjectGrades.length === 0) return "-";
    const sum = subjectGrades.reduce((acc, g) => acc + g.grade.grade, 0);
    return (sum / subjectGrades.length).toFixed(1);
  };

  const groupedGrades = grades?.reduce((acc, item) => {
    const subjectName = item.subject.name;
    if (!acc[subjectName]) {
      acc[subjectName] = [];
    }
    acc[subjectName].push(item);
    return acc;
  }, {} as Record<string, typeof grades>);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notas</h1>
          <p className="text-gray-600 mt-1">Gerencie as notas dos alunos</p>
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
                <CardTitle>Cadastrar Nova Nota</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleGradeSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
                    <Label htmlFor="quarter">Bimestre *</Label>
                    <Select name="quarter" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1º Bimestre</SelectItem>
                        <SelectItem value="2">2º Bimestre</SelectItem>
                        <SelectItem value="3">3º Bimestre</SelectItem>
                        <SelectItem value="4">4º Bimestre</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="grade">Nota (0-100) *</Label>
                    <Input
                      id="grade"
                      name="grade"
                      type="number"
                      min="0"
                      max="100"
                      required
                    />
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
                    <Button type="submit" className="w-full" disabled={createGradeMutation.isPending}>
                      Cadastrar
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  Boletim - {selectedEnrollment?.student.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingGrades ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-12 bg-gray-200 animate-pulse rounded" />
                    ))}
                  </div>
                ) : grades && grades.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Disciplina</TableHead>
                        <TableHead className="text-center">1º Bim</TableHead>
                        <TableHead className="text-center">2º Bim</TableHead>
                        <TableHead className="text-center">3º Bim</TableHead>
                        <TableHead className="text-center">4º Bim</TableHead>
                        <TableHead className="text-center">Média</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(groupedGrades || {}).map(([subjectName, subjectGrades]) => {
                        const gradesByQuarter = [1, 2, 3, 4].map((q) =>
                          subjectGrades.find((g) => g.grade.quarter === q)
                        );
                        return (
                          <TableRow key={subjectName}>
                            <TableCell className="font-medium">{subjectName}</TableCell>
                            {gradesByQuarter.map((g, idx) => (
                              <TableCell key={idx} className="text-center">
                                {g ? (
                                  <span className={g.grade.grade >= 60 ? "text-green-600 font-semibold" : "text-red-600 font-semibold"}>
                                    {g.grade.grade}
                                  </span>
                                ) : (
                                  "-"
                                )}
                              </TableCell>
                            ))}
                            <TableCell className="text-center font-bold">
                              {calculateAverage(subjectGrades)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    Nenhuma nota cadastrada para este aluno.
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

