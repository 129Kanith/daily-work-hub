import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axiosInstance } from '@/lib/axios';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

// Type definitions
interface FormDataType {
  work_description: string;
  hours_spent: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  report_date: string;
  attachment?: File | null;
}

interface ReportType {
  id: number;
  work_description: string;
  hours_spent: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  report_date: string;
  attachment?: string;
}

// Validation helper functions
const validateForm = (data: FormDataType): string | null => {
  if (!data.report_date) return 'Report date is required';
  if (!data.work_description.trim()) return 'Work description is required';
  if (!data.hours_spent) return 'Hours spent is required';
  
  const hours = parseFloat(data.hours_spent);
  if (isNaN(hours)) return 'Hours spent must be a valid number';
  if (hours < 0 || hours > 24) return 'Hours spent must be between 0 and 24';
  if (!data.status) return 'Status is required';
  
  return null;
};

// Helper function to construct FormData object for multipart submission
const constructFormData = (data: FormDataType): FormData => {
  const formData = new FormData();
  
  // Add required fields
  formData.append('work_description', data.work_description);
  formData.append('hours_spent', data.hours_spent);
  formData.append('status', data.status);
  formData.append('report_date', data.report_date);
  
  // Conditionally add attachment if present
  if (data.attachment) {
    formData.append('attachment', data.attachment);
  }
  
  return formData;
};

const ReportForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEditMode = !!id;

  const [formData, setFormData] = useState<FormDataType>({
    work_description: '',
    hours_spent: '',
    status: 'PENDING',
    report_date: new Date().toISOString().split('T')[0],
    attachment: null,
  });

  const { data: report } = useQuery<ReportType>({
    queryKey: ['report', id],
    queryFn: async () => {
      const response = await axiosInstance.get(`/reports/${id}/`);
      return response.data;
    },
    enabled: isEditMode,
  });

  useEffect(() => {
    if (report) {
      setFormData({
        work_description: report.work_description,
        hours_spent: report.hours_spent.toString(),
        status: report.status,
        report_date: report.report_date,
      });
    }
  }, [report]);

  const createMutation = useMutation({
    mutationFn: async (data: FormDataType) => {
      // Construct FormData for multipart submission
      const formDataPayload = constructFormData(data);
      
      // When sending FormData, omit Content-Type header to let browser set boundary
      const response = await axiosInstance.post('/reports/', formDataPayload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Report created successfully!');
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      navigate('/reports');
    },
    onError: (error: { response?: { data?: Record<string, unknown>; status?: number } }) => {
      let errorMessage = 'Failed to create report';
      
      if (error.response?.status === 415) {
        errorMessage = 'Content-Type mismatch. Ensure attachment is valid or contact support.';
      } else if (error.response?.data) {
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

  const updateMutation = useMutation({
    mutationFn: async (data: FormDataType) => {
      // Construct FormData for multipart submission
      const formDataPayload = constructFormData(data);
      
      // When sending FormData, set Content-Type header
      const response = await axiosInstance.put(`/reports/${id}/`, formDataPayload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Report updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      navigate('/reports');
    },
    onError: (error: { response?: { data?: Record<string, unknown>; status?: number } }) => {
      let errorMessage = 'Failed to update report';
      
      if (error.response?.status === 415) {
        errorMessage = 'Content-Type mismatch. Ensure attachment is valid or contact support.';
      } else if (error.response?.data) {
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form before submission
    const validationError = validateForm(formData);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    if (isEditMode) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>{isEditMode ? 'Edit Report' : 'Create New Report'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="report_date">Report Date</Label>
                <Input
                  id="report_date"
                  type="date"
                  value={formData.report_date}
                  onChange={(e) => setFormData({ ...formData, report_date: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="work_description">Work Description</Label>
                <Textarea
                  id="work_description"
                  placeholder="Describe your work for the day..."
                  value={formData.work_description}
                  onChange={(e) => setFormData({ ...formData, work_description: e.target.value })}
                  required
                  rows={6}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hours_spent">Hours Spent</Label>
                <Input
                  id="hours_spent"
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  placeholder="8.0"
                  value={formData.hours_spent}
                  onChange={(e) => setFormData({ ...formData, hours_spent: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="attachment">Attachment (Optional)</Label>
                <Input
                  id="attachment"
                  type="file"
                  onChange={(e) => setFormData({ ...formData, attachment: e.target.files?.[0] || null })}
                />
                {formData.attachment && (
                  <p className="text-sm text-muted-foreground">
                    Selected: {formData.attachment.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value as 'PENDING' | 'APPROVED' | 'REJECTED' })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="APPROVED">Approved</SelectItem>
                    <SelectItem value="REJECTED">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isEditMode ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>{isEditMode ? 'Update Report' : 'Create Report'}</>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/reports')}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ReportForm;
