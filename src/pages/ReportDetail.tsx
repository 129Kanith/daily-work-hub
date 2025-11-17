import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axiosInstance } from '@/lib/axios';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { ArrowLeft, Edit, MessageSquare } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { safeFormatDate, safeFormatDateTime } from '@/lib/dateUtils';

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

interface Comment {
  id: number;
  text: string;
  created_at: string;
  admin?: User;
}

interface Report {
  id: number;
  work_description: string;
  hours_spent: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  report_date: string;
  user?: User;
  comments?: Comment[];
}

const ReportDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');

  const { data: report, isLoading } = useQuery<Report>({
    queryKey: ['report', id],
    queryFn: async () => {
      const response = await axiosInstance.get(`/reports/${id}/`);
      return response.data;
    },
  });

  const commentMutation = useMutation({
    mutationFn: async (commentText: string) => {
      const response = await axiosInstance.post(`/reports/${id}/comment/`, {
        text: commentText,
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Comment added successfully!');
      setComment('');
      queryClient.invalidateQueries({ queryKey: ['report', id] });
    },
    onError: (error: { response?: { data?: Record<string, unknown> } }) => {
      let errorMessage = 'Failed to add comment';
      
      if (error.response?.data) {
        const data = error.response.data;
        if (typeof data === 'object' && !Array.isArray(data)) {
          const fieldErrors = Object.entries(data)
            .map(([field, errors]) => {
              const errorText = Array.isArray(errors) ? errors.join(', ') : errors;
              return `${field}: ${errorText}`;
            })
            .join('\n');
          if (fieldErrors) errorMessage = fieldErrors;
          else if ('detail' in data) errorMessage = data.detail as string;
        } else if ('detail' in data) {
          errorMessage = data.detail as string;
        }
      }
      
      toast.error(errorMessage, { duration: 5000 });
    },
  });

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim()) {
      commentMutation.mutate(comment);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="text-center py-8">Loading report...</div>
      </DashboardLayout>
    );
  }

  if (!report) {
    return (
      <DashboardLayout>
        <div className="text-center py-8">Report not found</div>
      </DashboardLayout>
    );
  }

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
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          {user?.role === 'EMPLOYEE' && report.status === 'PENDING' && (
            <Button onClick={() => navigate(`/report/${id}/edit`)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Report
            </Button>
          )}
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Report Details</CardTitle>
              {getStatusBadge(report.status)}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="text-muted-foreground">Report Date</Label>
                <p className="text-lg font-medium">{safeFormatDate(report.report_date, 'PPP', 'N/A')}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Hours Spent</Label>
                <p className="text-lg font-medium">{report.hours_spent} hours</p>
              </div>
              {user?.role === 'ADMIN' && (
                <>
                  <div>
                    <Label className="text-muted-foreground">Employee</Label>
                    <p className="text-lg font-medium">
                      {report.user?.first_name} {report.user?.last_name}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Department</Label>
                    <p className="text-lg font-medium">{report.user?.department?.name || 'N/A'}</p>
                  </div>
                </>
              )}
            </div>
            <div>
              <Label className="text-muted-foreground">Work Description</Label>
              <p className="mt-2 whitespace-pre-wrap text-foreground">{report.work_description}</p>
            </div>
          </CardContent>
        </Card>

        {user?.role === 'ADMIN' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Comments
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {report.comments?.length > 0 && (
                <div className="space-y-3">
                  {report.comments.map((comment: Comment) => (
                    <div key={comment.id} className="rounded-lg border border-border p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium">
                          {comment.admin?.first_name} {comment.admin?.last_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {safeFormatDateTime(comment.created_at, 'N/A')}
                        </p>
                      </div>
                      <p className="text-sm text-foreground">{comment.text}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddComment} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="comment">Add Comment</Label>
                  <Textarea
                    id="comment"
                    placeholder="Enter your comment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                  />
                </div>
                <Button type="submit" disabled={commentMutation.isPending || !comment.trim()}>
                  {commentMutation.isPending ? 'Adding...' : 'Add Comment'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ReportDetail;
