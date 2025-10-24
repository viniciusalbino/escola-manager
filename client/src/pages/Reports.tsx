import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { BarChart3, CreditCard, DollarSign, GraduationCap, TrendingDown, TrendingUp } from "lucide-react";

export default function Reports() {
  const { data: financialSummary, isLoading: loadingFinancial } = trpc.reports.financial.useQuery();
  const { data: studentStats, isLoading: loadingStudents } = trpc.reports.students.useQuery();
  const { data: tuitions } = trpc.tuitions.list.useQuery();

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(cents / 100);
  };

  const totalRevenue = (financialSummary?.totalPaid || 0) + (financialSummary?.totalPending || 0);
  const paymentRate = totalRevenue > 0 
    ? ((financialSummary?.totalPaid || 0) / totalRevenue * 100).toFixed(1)
    : 0;

  const activeRate = studentStats?.total 
    ? ((studentStats.totalActive || 0) / studentStats.total * 100).toFixed(1)
    : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600 mt-1">Análises e estatísticas do sistema</p>
        </div>

        {/* Financial Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Receita Total
              </CardTitle>
              <DollarSign className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              {loadingFinancial ? (
                <div className="h-8 w-32 bg-gray-200 animate-pulse rounded" />
              ) : (
                <>
                  <div className="text-2xl font-bold text-gray-900">
                    {formatCurrency(totalRevenue)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Pago + Pendente
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Recebido
              </CardTitle>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              {loadingFinancial ? (
                <div className="h-8 w-32 bg-gray-200 animate-pulse rounded" />
              ) : (
                <>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(financialSummary?.totalPaid || 0)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {paymentRate}% da receita total
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                A Receber
              </CardTitle>
              <CreditCard className="w-5 h-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              {loadingFinancial ? (
                <div className="h-8 w-32 bg-gray-200 animate-pulse rounded" />
              ) : (
                <>
                  <div className="text-2xl font-bold text-orange-600">
                    {formatCurrency(financialSummary?.totalPending || 0)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Pendente de pagamento
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Em Atraso
              </CardTitle>
              <TrendingDown className="w-5 h-5 text-red-600" />
            </CardHeader>
            <CardContent>
              {loadingFinancial ? (
                <div className="h-8 w-32 bg-gray-200 animate-pulse rounded" />
              ) : (
                <>
                  <div className="text-2xl font-bold text-red-600">
                    {formatCurrency(financialSummary?.totalOverdue || 0)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Mensalidades atrasadas
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Detailed Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                Resumo Financeiro Detalhado
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingFinancial ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-6 bg-gray-200 animate-pulse rounded" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <span className="text-gray-700 font-medium">Total Pago</span>
                    <span className="text-green-700 font-bold">
                      {formatCurrency(financialSummary?.totalPaid || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                    <span className="text-gray-700 font-medium">Total Pendente</span>
                    <span className="text-orange-700 font-bold">
                      {formatCurrency(financialSummary?.totalPending || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                    <span className="text-gray-700 font-medium">Total em Atraso</span>
                    <span className="text-red-700 font-bold">
                      {formatCurrency(financialSummary?.totalOverdue || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border-t-2 border-blue-200">
                    <span className="text-gray-900 font-bold">Receita Total</span>
                    <span className="text-blue-700 font-bold text-lg">
                      {formatCurrency(totalRevenue)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700 font-medium">Total de Mensalidades</span>
                    <span className="text-gray-900 font-bold">
                      {financialSummary?.count || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                    <span className="text-gray-700 font-medium">Taxa de Pagamento</span>
                    <span className="text-purple-700 font-bold">
                      {paymentRate}%
                    </span>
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
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-6 bg-gray-200 animate-pulse rounded" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <span className="text-gray-700 font-medium">Alunos Ativos</span>
                    <span className="text-green-700 font-bold">
                      {studentStats?.totalActive || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700 font-medium">Alunos Inativos</span>
                    <span className="text-gray-700 font-bold">
                      {studentStats?.totalInactive || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-gray-700 font-medium">Alunos Formados</span>
                    <span className="text-blue-700 font-bold">
                      {studentStats?.totalGraduated || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg border-t-2 border-green-200">
                    <span className="text-gray-900 font-bold">Total de Alunos</span>
                    <span className="text-green-700 font-bold text-lg">
                      {studentStats?.total || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                    <span className="text-gray-700 font-medium">Taxa de Alunos Ativos</span>
                    <span className="text-purple-700 font-bold">
                      {activeRate}%
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Tuitions Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Resumo de Mensalidades por Status</CardTitle>
          </CardHeader>
          <CardContent>
            {tuitions ? (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-sm text-gray-600 mb-1">Pendentes</p>
                  <p className="text-2xl font-bold text-yellow-700">
                    {tuitions.filter(t => t.tuition.status === "pending").length}
                  </p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-gray-600 mb-1">Pagas</p>
                  <p className="text-2xl font-bold text-green-700">
                    {tuitions.filter(t => t.tuition.status === "paid").length}
                  </p>
                </div>
                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <p className="text-sm text-gray-600 mb-1">Atrasadas</p>
                  <p className="text-2xl font-bold text-red-700">
                    {tuitions.filter(t => t.tuition.status === "overdue").length}
                  </p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-sm text-gray-600 mb-1">Canceladas</p>
                  <p className="text-2xl font-bold text-gray-700">
                    {tuitions.filter(t => t.tuition.status === "cancelled").length}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Carregando dados...
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

