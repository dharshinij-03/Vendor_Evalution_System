import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { vendorRequestService } from '../services/vendorRequestService';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const VendorRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await vendorRequestService.getVendorRequests();
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching vendor requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (id, action, rejectionReason = '') => {
    try {
      await vendorRequestService.reviewVendorRequest(id, action, rejectionReason);
      fetchRequests();
    } catch (error) {
      console.error('Error reviewing request:', error);
      alert(error.response?.data?.message || 'Error reviewing request');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending Approval':
        return 'bg-yellow-100 text-yellow-700';
      case 'Waiting Admin Approval':
        return 'bg-blue-100 text-blue-700';
      case 'Approved':
        return 'bg-green-100 text-green-700';
      case 'Rejected':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Vendor Requests</h1>
        <p className="text-muted-foreground">Review and approve vendor registrations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {requests.map((req) => (
          <Card key={req._id} className="shadow-lg">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{req.companyName}</CardTitle>
                  <CardDescription>{req.vendorName}</CardDescription>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(req.status)}`}>
                  {req.status}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                <p className="text-sm"><span className="font-medium">Email:</span> {req.email}</p>
                <p className="text-sm"><span className="font-medium">Phone:</span> {req.phone}</p>
                <p className="text-sm"><span className="font-medium">Business Type:</span> {req.businessType}</p>
              </div>
              {(user?.role === 'procurement' || user?.role === 'admin') && req.status === 'Pending Approval' && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleReview(req._id, 'approve')}
                    className="flex-1"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleReview(req._id, 'reject')}
                    className="flex-1"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Reject
                  </Button>
                </div>
              )}
              {user?.role === 'admin' && req.status === 'Waiting Admin Approval' && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleReview(req._id, 'approve')}
                    className="flex-1"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1" />
                    Final Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleReview(req._id, 'reject')}
                    className="flex-1"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Reject
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
