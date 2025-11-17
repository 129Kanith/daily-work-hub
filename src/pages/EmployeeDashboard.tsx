import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from '@/lib/axios';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Clock, CheckCircle, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { safeFormatDate } from '@/lib/dateUtils';

// Type definitions
interface Department {
  id: number;
  name: string;
}

interface Report {
  id: number;
  work_description: string;
  hours_spent: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  report_date: string;
}

const EmployeeDashboard = () => {
  const navigate = useNavigate();

  const { data: reports, isLoading } = useQuery<Report[]>({
    queryKey: ['employee-reports'],
    queryFn: async () => {
      const response = await axiosInstance.get('/reports/');
      return response.data;
    },
  });

  const totalReports = reports?.length || 0;
  const pendingReports = reports?.filter((r: Report) => r.status === 'PENDING').length || 0;
  const approvedReports = reports?.filter((r: Report) => r.status === 'APPROVED').length || 0;

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      PENDING: { variant: 'secondary', label: 'Pending' },
      APPROVED: { variant: 'default', label: 'Approved' },
      REJECTED: { variant: 'destructive', label: 'Rejected' },
    };
    const config = variants[status] || variants.PENDING;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalReports}</div>
              <p className="text-xs text-muted-foreground">All time submissions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingReports}</div>
              <p className="text-xs text-muted-foreground">Awaiting approval</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{approvedReports}</div>
              <p className="text-xs text-muted-foreground">Accepted reports</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/report/new')} size="lg" className="w-full md:w-auto">
              <PlusCircle className="mr-2 h-5 w-5" />
              Submit New Report
            </Button>
          </CardContent>
        </Card>

        {/* Recent Reports */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Reports</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading reports...</div>
            ) : reports?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No reports yet. Submit your first report to get started!
              </div>
            ) : (
              <div className="space-y-4">
                {reports?.slice(0, 5).map((report: Report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between rounded-lg border border-border p-4 hover:bg-accent/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/report/${report.id}`)}
                  >
                    <div className="flex-1">
                      <p className="font-medium text-foreground">
                        {safeFormatDate(report.report_date, 'PPP', 'N/A')}
                      </p>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {report.work_description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {report.hours_spent} hours
                      </p>
                    </div>
                    <div>{getStatusBadge(report.status)}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default EmployeeDashboard;
