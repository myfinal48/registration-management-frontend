
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { StatisticsDetail } from "@/types/statistics";

interface StatisticsChartsProps {
  statistics: StatisticsDetail;
}

const COLORS = {
  approved: "#22c55e",
  submitted: "#3b82f6",
  inProgress: "#f59e0b",
  rejected: "#ef4444",
};

export function StatisticsCharts({ statistics }: StatisticsChartsProps) {
  // Données pour le graphique en secteurs (répartition des candidatures)
  const applicationData = [
    { name: "Approuvées", value: statistics.approvedApplicationsCount, color: COLORS.approved },
    { name: "Soumises", value: statistics.submittedApplicationsCount, color: COLORS.submitted },
    { name: "En cours", value: statistics.inProgressApplicationsCount, color: COLORS.inProgress },
    { name: "Rejetées", value: statistics.rejectedApplicationsCount, color: COLORS.rejected },
  ].filter(item => item.value > 0);

  // Données pour le graphique en barres (paiements)
  const paymentData = [
    {
      name: "Paiements",
      completed: statistics.completedPaymentsAmount,
      pending: statistics.pendingPaymentsAmount,
      expected: statistics.expectedAmount,
    },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{`${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.dataKey}: ${entry.value.toLocaleString()} XAF`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const PieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{data.name}</p>
          <p style={{ color: data.payload.color }}>
            {`${data.value} candidatures`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Graphique en secteurs - Répartition des candidatures */}
      <Card>
        <CardHeader>
          <CardTitle>Répartition des Candidatures</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={applicationData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {applicationData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Graphique en barres - Paiements */}
      <Card>
        <CardHeader>
          <CardTitle>Analyse des Paiements</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={paymentData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="completed" fill={COLORS.approved} name="Payé" />
              <Bar dataKey="pending" fill={COLORS.inProgress} name="En attente" />
              <Bar dataKey="expected" fill="#e5e7eb" name="Attendu" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
