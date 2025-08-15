"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis, Bar, BarChart } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { StatisticsDetail } from "@/types/statistics"
import { formatCurrency } from "@/lib/utils"

interface StatisticsChartProps {
  data: StatisticsDetail
}

const chartConfig = {
  applications: {
    label: "Candidatures",
    color: "var(--chart-1)",
  },
  payments: {
    label: "Paiements",
    color: "var(--chart-2)",
  },
  amount: {
    label: "Montant",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig

export function StatisticsChart({ data }: StatisticsChartProps) {
  const [chartType, setChartType] = React.useState("overview")

  // Prepare data for overview chart
  const overviewData = [
    {
      category: "Candidatures",
      total: data.applicationCount,
      completed: data.approvedApplicationsCount,
      pending: data.inProgressApplicationsCount,
      rejected: data.rejectedApplicationsCount,
    },
    {
      category: "Paiements",
      total: data.applicationCount,
      completed: data.completedPaymentsCount,
      pending: data.pendingPaymentsCount,
      rejected: 0,
    },
  ]

  // Prepare data for amount chart
  const amountData = [
    {
      category: "Montant Attendu",
      amount: data.expectedAmount,
      fill: "var(--chart-1)",
    },
    {
      category: "Montant Reçu",
      amount: data.receivedAmount,
      fill: "var(--chart-2)",
    },
    {
      category: "Montant Restant",
      amount: data.expectedAmount - data.receivedAmount,
      fill: "var(--chart-3)",
    },
  ]

  return (
    <Card>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
        <div className="grid flex-1 gap-1">
          <CardTitle>Aperçu Graphique des Statistiques</CardTitle>
          <CardDescription>
            Visualisation des données de la session {data.sessionName} ({data.sessionYear})
          </CardDescription>
        </div>
        <Select value={chartType} onValueChange={setChartType}>
          <SelectTrigger
            className="w-[180px] rounded-lg"
            aria-label="Sélectionner un type de graphique"
          >
            <SelectValue placeholder="Type de graphique" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="overview" className="rounded-lg">
              Vue d'ensemble
            </SelectItem>
            <SelectItem value="amounts" className="rounded-lg">
              Montants
            </SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {chartType === "overview" ? (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[300px] w-full"
          >
            <AreaChart data={overviewData}>
              <defs>
                <linearGradient id="fillCompleted" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0.1}
                  />
                </linearGradient>
                <linearGradient id="fillPending" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--chart-2)"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--chart-2)"
                    stopOpacity={0.1}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="category"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Area
                dataKey="completed"
                type="natural"
                fill="url(#fillCompleted)"
                stroke="var(--chart-1)"
                stackId="a"
              />
              <Area
                dataKey="pending"
                type="natural"
                fill="url(#fillPending)"
                stroke="var(--chart-2)"
                stackId="a"
              />
              <ChartLegend content={<ChartLegendContent />} />
            </AreaChart>
          </ChartContainer>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[300px] w-full"
          >
            <BarChart data={amountData}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="category"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => value.replace("Montant ", "")}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => [formatCurrency(Number(value), "XAF"), "Montant"]}
                  />
                }
              />
              <Bar
                dataKey="amount"
                fill="var(--chart-1)"
                radius={4}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}