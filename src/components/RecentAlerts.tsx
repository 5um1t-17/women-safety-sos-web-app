"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, MapPin, CheckCircle, XCircle, AlertCircle } from "lucide-react";

interface Alert {
  id: number;
  latitude: number;
  longitude: number;
  alertMessage: string | null;
  status: string;
  createdAt: string;
  resolvedAt: string | null;
}

interface RecentAlertsProps {
  userId: number | undefined;
}

export default function RecentAlerts({ userId }: RecentAlertsProps) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      fetchAlerts();
    }
  }, [userId]);

  const fetchAlerts = async () => {
    try {
      const response = await fetch(`/api/sos/alerts?userId=${userId}&limit=5`);
      if (response.ok) {
        const data = await response.json();
        setAlerts(data.alerts);
      }
    } catch (error) {
      console.error("Error fetching alerts:", error);
    } finally {
      setLoading(false);
    }
  };

  const resolveAlert = async (alertId: number) => {
    try {
      const response = await fetch(`/api/sos/alerts/resolve?id=${alertId}`, {
        method: "PUT",
      });

      if (response.ok) {
        fetchAlerts();
      }
    } catch (error) {
      console.error("Error resolving alert:", error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-red-500 hover:bg-red-600">
            <AlertCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        );
      case "resolved":
        return (
          <Badge className="bg-green-500 hover:bg-green-600">
            <CheckCircle className="w-3 h-3 mr-1" />
            Resolved
          </Badge>
        );
      case "cancelled":
        return (
          <Badge className="bg-gray-500 hover:bg-gray-600">
            <XCircle className="w-3 h-3 mr-1" />
            Cancelled
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <p className="text-gray-500">Loading alerts...</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <Clock className="w-5 h-5 mr-2 text-purple-600" />
        Recent Alerts
      </h2>

      <div className="space-y-4">
        {alerts.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">
            No alerts sent yet. Stay safe! 🛡️
          </p>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-purple-300 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    {getStatusBadge(alert.status)}
                    <span className="text-xs text-gray-500">
                      {new Date(alert.createdAt).toLocaleString()}
                    </span>
                  </div>
                  {alert.alertMessage && (
                    <p className="text-sm text-gray-700 mb-2">{alert.alertMessage}</p>
                  )}
                  <div className="flex items-center text-xs text-gray-600">
                    <MapPin className="w-3 h-3 mr-1" />
                    {alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}
                  </div>
                </div>
                {alert.status === "active" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-green-600 text-green-600 hover:bg-green-50"
                    onClick={() => resolveAlert(alert.id)}
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Resolve
                  </Button>
                )}
              </div>
              {alert.resolvedAt && (
                <p className="text-xs text-gray-500">
                  Resolved: {new Date(alert.resolvedAt).toLocaleString()}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
