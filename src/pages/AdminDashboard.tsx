import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from '@/lib/axios';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, FileText, Clock, TrendingUp } from 'lucide-react';
import { isToday } from 'date-fns';
import { safeFormatDate } from '@/lib/dateUtils';

// Type definitions
interface Department {
  id: number;
  name: string;
}

interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE';
  department?: Department;
}

interface Report {
  id: number;
  work_description: string;
  hours_spent: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  report_date: string;
  user?: User;
}

// Helper function to safely check if date is today
const isTodayReport = (dateString: string | null | undefined): boolean => {
  if (!dateString) return false;
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return false;
    return isToday(date);
  } catch {
    return false;
  }
};

const AdminDashboard = () => {
  const { data: users } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await axiosInstance.get('/users/');
      return response.data;
    },
  });

  const { data: reports } = useQuery<Report[]>({
    queryKey: ['all-reports'],
    queryFn: async () => {
      const response = await axiosInstance.get('/reports/');
      return response.data;
    },
  });

  const totalUsers = users?.length || 0;
  const todayReports = reports?.filter((r: Report) => isTodayReport(r.report_date)).length || 0;
  const pendingReports = reports?.filter((r: Report) => r.status === 'PENDING').length || 0;
  const totalReports = reports?.length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUsers}</div>
              <p className="text-xs text-muted-foreground">Active employees</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Reports Today</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{todayReports}</div>
              <p className="text-xs text-muted-foreground">Submitted today</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingReports}</div>
              <p className="text-xs text-muted-foreground">Awaiting action</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalReports}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Users */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Users</CardTitle>
          </CardHeader>
          <CardContent>
            {users?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No users found</div>
            ) : (
              <div className="space-y-4">
                {users?.slice(0, 5).map((user: any) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between rounded-lg border border-border p-4"
                  >
                    <div>
                      <p className="font-medium text-foreground">
                        {user.first_name} {user.last_name}
                      </p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-primary">{user.role}</p>
                      <p className="text-xs text-muted-foreground">
                        {user.department?.name || 'No department'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Reports */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Reports</CardTitle>
          </CardHeader>
          <CardContent>
            {reports?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No reports submitted yet</div>
            ) : (
              <div className="space-y-4">
                {reports?.slice(0, 5).map((report: Report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between rounded-lg border border-border p-4"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-foreground">
                        {report.user?.first_name} {report.user?.last_name}
                      </p>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {report.work_description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {safeFormatDate(report.report_date, 'PPP', 'N/A')} • {report.hours_spent} hours
                      </p>
                    </div>
                    <div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          report.status === 'APPROVED'
                            ? 'bg-success/10 text-success'
                            : report.status === 'REJECTED'
                            ? 'bg-destructive/10 text-destructive'
                            : 'bg-secondary text-secondary-foreground'
                        }`}
                      >
                        {report.status}
                      </span>
                    </div>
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

export default AdminDashboard;
