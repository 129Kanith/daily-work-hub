import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from '@/lib/axios';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PlusCircle, Eye, Edit, Trash2, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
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

const ReportList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: reports, isLoading } = useQuery<Report[]>({
    queryKey: ['reports'],
    queryFn: async () => {
      const response = await axiosInstance.get('/reports/');
      return response.data;
    },
  });

  const filteredReports = reports?.filter((report: Report) => {
    const matchesStatus = statusFilter === 'ALL' || report.status === statusFilter;
    const matchesSearch = report.work_description
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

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
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search reports..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
            {user?.role === 'EMPLOYEE' && (
              <Button onClick={() => navigate('/report/new')}>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Report
              </Button>
            )}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Reports</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading reports...</div>
            ) : filteredReports?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No reports found. {user?.role === 'EMPLOYEE' && 'Create your first report!'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Description</th>
                      {user?.role === 'ADMIN' && (
                        <th className="text-left p-4 text-sm font-medium text-muted-foreground">User</th>
                      )}
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Hours</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                      <th className="text-right p-4 text-sm font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReports?.map((report: Report) => (
                      <tr key={report.id} className="border-b border-border hover:bg-accent/50">
                        <td className="p-4 text-sm">{safeFormatDate(report.report_date, 'PP', 'N/A')}</td>
                        <td className="p-4 text-sm max-w-md truncate">{report.work_description}</td>
                        {user?.role === 'ADMIN' && (
                          <td className="p-4 text-sm">
                            {report.user?.first_name} {report.user?.last_name}
                          </td>
                        )}
                        <td className="p-4 text-sm">{report.hours_spent}h</td>
                        <td className="p-4">{getStatusBadge(report.status)}</td>
                        <td className="p-4">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => navigate(`/report/${report.id}`)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {user?.role === 'EMPLOYEE' && report.status === 'PENDING' && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => navigate(`/report/${report.id}/edit`)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ReportList;
