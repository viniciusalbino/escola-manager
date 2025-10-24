import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { BarChart3, CreditCard, GraduationCap, TrendingUp, Users } from "lucide-react";

export default function Home() {
  const { data: financialSummary, isLoading: loadingFinancial } = trpc.reports.financial.useQuery();
  const { data: studentStats, isLoading: loadingStudents } = trpc.reports.students.useQuery();

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(cents / 100);
  };

  const stats = [
    {
      title: "Alunos Ativos",
      value: studentStats?.totalActive || 0,
      icon: GraduationCap,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Total de Alunos",
      value: studentStats?.total || 0,
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Mensalidades Pagas",
      value: formatCurrency(financialSummary?.totalPaid || 0),
      icon: CreditCard,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
    },
    {
      title: "Mensalidades Pendentes",
      value: formatCurrency(financialSummary?.totalPending || 0),
      icon: TrendingUp,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Visão geral do sistema de gestão escolar</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">
                    {loadingFinancial || loadingStudents ? (
                      <div className="h-8 w-24 bg-gray-200 animate-pulse rounded" />
                    ) : (
                      stat.value
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Additional Info Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                Resumo Financeiro
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingFinancial ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-6 bg-gray-200 animate-pulse rounded" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Pago:</span>
                    <span className="font-semibold text-green-600">
                      {formatCurrency(financialSummary?.totalPaid || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Pendente:</span>
                    <span className="font-semibold text-orange-600">
                      {formatCurrency(financialSummary?.totalPending || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total em Atraso:</span>
                    <span className="font-semibold text-red-600">
                      {formatCurrency(financialSummary?.totalOverdue || 0)}
                    </span>
                  </div>
                  <div className="pt-3 border-t">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-900 font-medium">Total de Mensalidades:</span>
                      <span className="font-bold text-gray-900">
                        {financialSummary?.count || 0}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <GraduationCap className="w-5 h-5 mr-2 text-green-600" />
                Estatísticas de Alunos
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingStudents ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-6 bg-gray-200 animate-pulse rounded" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Ativos:</span>
                    <span className="font-semibold text-green-600">
                      {studentStats?.totalActive || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Inativos:</span>
                    <span className="font-semibold text-gray-600">
                      {studentStats?.totalInactive || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Formados:</span>
                    <span className="font-semibold text-blue-600">
                      {studentStats?.totalGraduated || 0}
                    </span>
                  </div>
                  <div className="pt-3 border-t">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-900 font-medium">Total de Alunos:</span>
                      <span className="font-bold text-gray-900">
                        {studentStats?.total || 0}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}

