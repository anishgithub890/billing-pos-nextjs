'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { apiService } from '@/lib/api'
import { SalesData } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { InputWithLabel } from '@/components/ui/input-with-label'
import { toast } from 'sonner'

export default function ReceiptsPage() {
  const { user, token } = useAuth()
  const [receipts, setReceipts] = useState<SalesData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dateRange, setDateRange] = useState({
    from: '',
    to: ''
  })

  const loadReceipts = useCallback(async (from?: string, to?: string) => {
    try {
      const fromDate = from || dateRange.from
      const toDate = to || dateRange.to
      
      const response = await apiService.getApi(
        `dashboard/receipt/${token}/${user?.permission.DASHBOARD}/${fromDate}/${toDate}/${user?.data.user}`
      )
      
      if (response.success) {
        setReceipts((response.success as { data: SalesData[] }).data)
      } else {
        toast.error('Failed to load receipts')
      }
    } catch {
      toast.error('An error occurred while loading receipts')
    } finally {
      setIsLoading(false)
    }
  }, [token, user?.permission.DASHBOARD, user?.data.user, dateRange.from, dateRange.to])

  useEffect(() => {
    loadReceipts()
  }, [loadReceipts])

  const handleDateChange = (field: 'from' | 'to', value: string) => {
    const newRange = { ...dateRange, [field]: value }
    setDateRange(newRange)
    
    if (newRange.from && newRange.to) {
      loadReceipts(newRange.from, newRange.to)
    }
  }

  const handleDelete = async (billno: string) => {
    if (confirm('Are you sure you want to delete this receipt?')) {
      try {
        const response = await apiService.deleteApi(`invoice/${token}/receipt/${billno}/${user?.data.user}`)
        
        if (response.success) {
          toast.success('Receipt deleted successfully')
          loadReceipts()
        } else {
          toast.error('Failed to delete receipt')
        }
      } catch {
        toast.error('An error occurred while deleting the receipt')
      }
    }
  }

  const handlePrint = (billno: string) => {
    
    window.open(`/print/receipt/${billno}`, '_blank', 'location=yes,height=570,width=520,scrollbars=yes,status=yes')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading receipts...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900">Receipts</h1>
        <p className="text-gray-600">Manage and view receipt records</p>
      </div>

      {/* Date Filter */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Filter by Date</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputWithLabel
            label="From Date"
            type="date"
            value={dateRange.from}
            onChange={(e) => handleDateChange('from', e.target.value)}
          />
          <InputWithLabel
            label="To Date"
            type="date"
            value={dateRange.to}
            onChange={(e) => handleDateChange('to', e.target.value)}
          />
        </div>
      </div>

      {/* Receipts Table */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Receipt Records</h2>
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Card
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {receipts.map((receipt) => (
                <tr key={receipt.BILLNO}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(receipt.BILLDATE)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {receipt.BILLNO}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {receipt.CUSTOMER}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(receipt.TOTAL)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(receipt.CASH)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(receipt.CARD || 0)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handlePrint(receipt.BILLNO)}
                      >
                        Print
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {/* Navigate to view */}}
                      >
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(receipt.BILLNO)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {receipts.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No receipts found for the selected date range.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
