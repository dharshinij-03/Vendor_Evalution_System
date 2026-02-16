import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { vendorService } from '../services/vendorService';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';

export const Vendors = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    contactEmail: '',
    performanceScore: '',
    deliveryScore: '',
    qualityScore: '',
  });

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const response = await vendorService.getVendors();
      setVendors(response.data);
    } catch (error) {
      console.error('Error fetching vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (vendor = null) => {
    if (vendor) {
      setEditingVendor(vendor);
      setFormData({
        name: vendor.name,
        category: vendor.category,
        contactEmail: vendor.contactEmail,
        performanceScore: vendor.performanceScore,
        deliveryScore: vendor.deliveryScore,
        qualityScore: vendor.qualityScore,
      });
    } else {
      setEditingVendor(null);
      setFormData({
        name: '',
        category: '',
        contactEmail: '',
        performanceScore: '',
        deliveryScore: '',
        qualityScore: '',
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingVendor(null);
    setFormData({
      name: '',
      category: '',
      contactEmail: '',
      performanceScore: '',
      deliveryScore: '',
      qualityScore: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        performanceScore: Number(formData.performanceScore),
        deliveryScore: Number(formData.deliveryScore),
        qualityScore: Number(formData.qualityScore),
      };

      if (editingVendor) {
        await vendorService.updateVendor(editingVendor._id, data);
      } else {
        await vendorService.createVendor(data);
      }

      fetchVendors();
      handleCloseModal();
    } catch (error) {
      console.error('Error saving vendor:', error);
      alert(error.response?.data?.message || 'Error saving vendor');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this vendor?')) {
      try {
        await vendorService.deleteVendor(id);
        fetchVendors();
      } catch (error) {
        console.error('Error deleting vendor:', error);
        alert('Error deleting vendor');
      }
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'High Risk':
        return 'text-red-600 bg-red-100';
      case 'Medium Risk':
        return 'text-yellow-600 bg-yellow-100';
      case 'Low Risk':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-muted-foreground">Loading vendors...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Vendor Management</h1>
          <p className="text-muted-foreground">Manage and evaluate your vendors</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add Vendor
        </Button>
      </div>

      {/* Vendors Table */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Vendors</CardTitle>
          <CardDescription>List of all registered vendors</CardDescription>
        </CardHeader>
        <CardContent>
          {vendors.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 font-semibold">Vendor Name</th>
                    <th className="text-left p-4 font-semibold">Category</th>
                    <th className="text-left p-4 font-semibold">Contact Email</th>
                    <th className="text-left p-4 font-semibold">Performance</th>
                    <th className="text-left p-4 font-semibold">Delivery</th>
                    <th className="text-left p-4 font-semibold">Quality</th>
                    <th className="text-left p-4 font-semibold">Final Score</th>
                    <th className="text-left p-4 font-semibold">Risk Level</th>
                    <th className="text-left p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.map((vendor) => (
                    <tr key={vendor._id} className="border-b border-border hover:bg-accent/50">
                      <td className="p-4 font-medium">{vendor.name}</td>
                      <td className="p-4">{vendor.category}</td>
                      <td className="p-4">{vendor.contactEmail}</td>
                      <td className="p-4">{vendor.performanceScore}</td>
                      <td className="p-4">{vendor.deliveryScore}</td>
                      <td className="p-4">{vendor.qualityScore}</td>
                      <td className="p-4 font-semibold">{vendor.finalScore}</td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(
                            vendor.riskLevel
                          )}`}
                        >
                          {vendor.riskLevel}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenModal(vendor)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(vendor._id)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p className="mb-4">No vendors found</p>
              <Button onClick={() => handleOpenModal()}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Vendor
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{editingVendor ? 'Edit Vendor' : 'Add New Vendor'}</CardTitle>
                <CardDescription>
                  {editingVendor
                    ? 'Update vendor information'
                    : 'Fill in the details to add a new vendor'}
                </CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={handleCloseModal}>
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Vendor Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Contact Email *</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="performanceScore">Performance Score *</Label>
                    <Input
                      id="performanceScore"
                      type="number"
                      min="0"
                      max="100"
                      value={formData.performanceScore}
                      onChange={(e) =>
                        setFormData({ ...formData, performanceScore: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deliveryScore">Delivery Score *</Label>
                    <Input
                      id="deliveryScore"
                      type="number"
                      min="0"
                      max="100"
                      value={formData.deliveryScore}
                      onChange={(e) =>
                        setFormData({ ...formData, deliveryScore: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="qualityScore">Quality Score *</Label>
                    <Input
                      id="qualityScore"
                      type="number"
                      min="0"
                      max="100"
                      value={formData.qualityScore}
                      onChange={(e) =>
                        setFormData({ ...formData, qualityScore: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={handleCloseModal}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    <Save className="w-4 h-4 mr-2" />
                    {editingVendor ? 'Update' : 'Create'} Vendor
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
