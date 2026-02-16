import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { vendorService } from '../services/vendorService';
import { Trophy, AlertTriangle, TrendingUp } from 'lucide-react';

export const Analytics = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const response = await vendorService.getVendors();
      // Sort by final score descending
      const sortedVendors = response.data.sort((a, b) => b.finalScore - a.finalScore);
      setVendors(sortedVendors);
    } catch (error) {
      console.error('Error fetching vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'High Risk':
        return 'text-red-600 bg-red-100 border-red-200';
      case 'Medium Risk':
        return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'Low Risk':
        return 'text-green-600 bg-green-100 border-green-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const topPerformer = vendors.length > 0 ? vendors[0] : null;
  const highRiskVendors = vendors.filter((v) => v.riskLevel === 'High Risk');

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-muted-foreground">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Analytics & Rankings</h1>
        <p className="text-muted-foreground">Vendor performance rankings and insights</p>
      </div>

      {/* Top Performer & High Risk Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Top Performer */}
        <Card className="shadow-sm border-2 border-green-200">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-green-100">
                <Trophy className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <CardTitle>Top Performer</CardTitle>
                <CardDescription>Highest scoring vendor</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {topPerformer ? (
              <div>
                <h3 className="text-2xl font-bold mb-2">{topPerformer.name}</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Final Score:</span>
                    <span className="font-semibold text-green-600">{topPerformer.finalScore} / 100</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Category:</span>
                    <span className="font-medium">{topPerformer.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Risk Level:</span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(
                        topPerformer.riskLevel
                      )}`}
                    >
                      {topPerformer.riskLevel}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">No vendors available</p>
            )}
          </CardContent>
        </Card>

        {/* High Risk Vendors Summary */}
        <Card className="shadow-sm border-2 border-red-200">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-red-100">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <CardTitle>High Risk Vendors</CardTitle>
                <CardDescription>Vendors requiring attention</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {highRiskVendors.length > 0 ? (
              <div>
                <div className="text-3xl font-bold text-red-600 mb-4">
                  {highRiskVendors.length}
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {highRiskVendors.map((vendor) => (
                    <div
                      key={vendor._id}
                      className="flex items-center justify-between p-2 rounded-lg bg-red-50"
                    >
                      <span className="font-medium">{vendor.name}</span>
                      <span className="text-sm text-red-600 font-semibold">
                        {vendor.finalScore} / 100
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <TrendingUp className="w-12 h-12 mx-auto mb-2 text-green-600 opacity-50" />
                <p className="text-muted-foreground">No high-risk vendors</p>
                <p className="text-sm text-muted-foreground">Great job!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Vendor Rankings Table */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Vendor Rankings</CardTitle>
          <CardDescription>All vendors ranked by performance score</CardDescription>
        </CardHeader>
        <CardContent>
          {vendors.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 font-semibold">Rank</th>
                    <th className="text-left p-4 font-semibold">Vendor Name</th>
                    <th className="text-left p-4 font-semibold">Category</th>
                    <th className="text-left p-4 font-semibold">Performance</th>
                    <th className="text-left p-4 font-semibold">Delivery</th>
                    <th className="text-left p-4 font-semibold">Quality</th>
                    <th className="text-left p-4 font-semibold">Final Score</th>
                    <th className="text-left p-4 font-semibold">Risk Level</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.map((vendor, index) => (
                    <tr
                      key={vendor._id}
                      className={`border-b border-border hover:bg-accent/50 ${
                        index === 0 ? 'bg-green-50' : ''
                      }`}
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {index === 0 && <Trophy className="w-5 h-5 text-yellow-500" />}
                          <span className="font-semibold">#{index + 1}</span>
                        </div>
                      </td>
                      <td className="p-4 font-medium">{vendor.name}</td>
                      <td className="p-4">{vendor.category}</td>
                      <td className="p-4">{vendor.performanceScore}</td>
                      <td className="p-4">{vendor.deliveryScore}</td>
                      <td className="p-4">{vendor.qualityScore}</td>
                      <td className="p-4">
                        <span className="font-semibold text-lg">{vendor.finalScore}</span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium border ${getRiskColor(
                            vendor.riskLevel
                          )}`}
                        >
                          {vendor.riskLevel}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No vendors available for ranking</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
