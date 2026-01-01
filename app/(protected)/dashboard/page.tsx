'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { apiService } from '@/lib/api'
import { DashboardData, ChartData, SalesData } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { InputWithLabel } from '@/components/ui/input-with-label'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { toast } from 'sonner'

const COLORS = ['#66BB6A', '#666ABB', '#B6A66B', '#BB6A66']

export default function DashboardPage() {
  const { user, token, getChartDate, setChartDate, getSalesDate, setSalesDate } = useAuth()
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const [salesData, setSalesData] = useState<SalesData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [chartDateRange, setChartDateRange] = useState({
    from: '',
    to: ''
  })
  const [salesDateRange, setSalesDateRange] = useState({
    from: '',
    to: ''
  })

  const loadChartData = useCallback(async (from: string, to: string) => {
    try {
      const response = await apiService.getApi(
        `dashboard/barChart/${token}/${user?.permission.DASHBOARD}/${from}/${to}/${user?.data.user}`
      )
      
      if (response.success) {
        setChartData(response.success as ChartData)
        setChartDate({ from, to })
      }
    } catch (error) {
      console.error('Error loading chart data:', error)
    }
  }, [token, user?.permission.DASHBOARD, user?.data.user, setChartDate])

  const loadSalesData = useCallback(async (from: string, to: string) => {
    try {
      const response = await apiService.getApi(
        `dashboard/sales/${token}/1/${user?.permission.DASHBOARD}/${from}/${to}/${user?.data.user}`
      )
      
      if (response.success) {
        setSalesData((response.success as { data: SalesData[] }).data)
        setSalesDate({ from, to })
      }
    } catch (error) {
      console.error('Error loading sales data:', error)
    }
  }, [token, user?.permission.DASHBOARD, user?.data.user, setSalesDate])

  const loadDashboardData = useCallback(async () => {
    try {
      const timezone = getTimezoneOffset()
      const response = await apiService.getApi(`dashboard/init/${token}/${timezone}`)
      
      if (response.success) {
        const dashboardData = response.success as DashboardData
        setDashboardData(dashboardData)
        const company = dashboardData.company
        
        // Set default date ranges
        const chartDates = getChartDate() || { from: company.PREVDATE, to: company.CURRDATE }
        const salesDates = getSalesDate() || { from: company.PREVDATE, to: company.CURRDATE }
        
        setChartDateRange(chartDates)
        setSalesDateRange(salesDates)
        
        // Load chart data
        loadChartData(chartDates.from, chartDates.to)
        loadSalesData(salesDates.from, salesDates.to)
      } else {
        toast.error('Failed to load dashboard data')
      }
    } catch {
      toast.error('An error occurred while loading dashboard data')
    } finally {
      setIsLoading(false)
    }
  }, [token, getChartDate, getSalesDate, loadChartData, loadSalesData])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  const getTimezoneOffset = () => {
    const offset = new Date().getTimezoneOffset() / 60
    return offset <= 0 ? `+${(-offset).toFixed(2).replace('.', ':')}` : (-offset).toFixed(2).replace('.', ':')
  }

  const handleChartDateChange = (field: 'from' | 'to', value: string) => {
    const newRange = { ...chartDateRange, [field]: value }
    setChartDateRange(newRange)
    
    if (newRange.from && newRange.to) {
      loadChartData(newRange.from, newRange.to)
    }
  }

  const handleSalesDateChange = (field: 'from' | 'to', value: string) => {
    const newRange = { ...salesDateRange, [field]: value }
    setSalesDateRange(newRange)
    
    if (newRange.from && newRange.to) {
      loadSalesData(newRange.from, newRange.to)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome back, {user?.data.name}</p>
      </div>

      {/* Chart Section */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Sales Analytics</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <InputWithLabel
            label="From Date"
            type="date"
            value={chartDateRange.from}
            onChange={(e) => handleChartDateChange('from', e.target.value)}
          />
          <InputWithLabel
            label="To Date"
            type="date"
            value={chartDateRange.to}
            onChange={(e) => handleChartDateChange('to', e.target.value)}
          />
        </div>

        {chartData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Chart */}
            <div>
              <h3 className="text-md font-medium text-gray-900 mb-4">Sales by Payment Method</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData.barChart}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="NAME" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Legend />
                  <Bar dataKey="CASH" fill="#66BB6A" name="Cash Sales" />
                  {dashboardData?.company.ISCARD && <Bar dataKey="CARD" fill="#666ABB" name="Card Sales" />}
                  {user?.permission.ISCREDIT && <Bar dataKey="CREDIT" fill="#B6A66B" name="Credit Sales" />}
                  {dashboardData?.company.ISGIFT && <Bar dataKey="GIFT" fill="#BB6A66" name="Gift Sales" />}
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie Chart */}
            <div>
              <h3 className="text-md font-medium text-gray-900 mb-4">Sales Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={Object.entries(chartData.pieChart).map(([key, value]) => ({ name: key, value }))}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name} ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {Object.entries(chartData.pieChart).map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Sales Data Section */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Sales</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <InputWithLabel
            label="From Date"
            type="date"
            value={salesDateRange.from}
            onChange={(e) => handleSalesDateChange('from', e.target.value)}
          />
          <InputWithLabel
            label="To Date"
            type="date"
            value={salesDateRange.to}
            onChange={(e) => handleSalesDateChange('to', e.target.value)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bill No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cash
                </th>
                {dashboardData?.company.ISCARD && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Card
                  </th>
                )}
                {user?.permission.ISCREDIT && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Credit
                  </th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {salesData.map((sale) => (
                <tr key={sale.SALESID}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(sale.BILLDATE)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {sale.BILLNO}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {sale.CUSTOMER}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(sale.TOTAL)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(sale.CASH)}
                  </td>
                  {dashboardData?.company.ISCARD && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(sale.CARD || 0)}
                    </td>
                  )}
                  {user?.permission.ISCREDIT && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(sale.CREDIT || 0)}
                    </td>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <Button size="sm" variant="outline" className="mr-2">
                      View
                    </Button>
                    <Button size="sm" variant="outline">
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
