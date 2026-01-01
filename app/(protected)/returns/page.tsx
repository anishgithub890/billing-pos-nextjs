'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/contexts/AuthContext'
import { apiService } from '@/lib/api'
import { Customer, InventoryItem, Company, CreditBill } from '@/types'
import { formatCurrency, calculateRoundOff } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { InputWithLabel } from '@/components/ui/input-with-label'
import { SelectWithLabel } from '@/components/ui/select-with-label'
import { toast } from 'sonner'

const returnItemSchema = z.object({
  name: z.string().min(1, 'Item name is required'),
  qty: z.number().min(0, 'Quantity must be positive'),
  rate: z.number().min(0, 'Rate must be positive'),
  amount: z.number(),
})

const creditBillSchema = z.object({
  SALESBILLNO: z.string().min(1, 'Sales bill number is required'),
  SALESID: z.number(),
  BALANCE: z.number(),
  AMOUNT: z.number().min(0, 'Amount must be positive'),
})

const returnFormSchema = z.object({
  BILLTYPE: z.string(),
  BILLNO: z.string().min(1, 'Bill number is required'),
  BILLDATE: z.string().min(1, 'Bill date is required'),
  CUSTOMER: z.string(),
  INVENTORY: z.array(returnItemSchema),
  SUBTOTAL: z.number(),
  ROUNDOFF: z.number(),
  ROUNDTYPE: z.boolean(),
  TOTAL: z.number(),
  TAXABLE: z.number(),
  VAT: z.number(),
  BALANCE: z.number(),
  CREDIT: z.number(),
  CASHRECEIVED: z.number().min(0),
  ISCREDIT: z.boolean(),
  CREDITENTRY: z.array(creditBillSchema),
  CREATEDBY: z.string(),
})

type ReturnFormData = z.infer<typeof returnFormSchema>

export default function ReturnsPage() {
  const { user, token } = useAuth()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [company, setCompany] = useState<Company | null>(null)
  const [creditBills, setCreditBills] = useState<CreditBill[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [, setShowAdd] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ReturnFormData>({
    resolver: zodResolver(returnFormSchema),
    defaultValues: {
      BILLTYPE: 'return',
      CUSTOMER: '',
      INVENTORY: [{ name: '', qty: 1, rate: 0, amount: 0 }],
      SUBTOTAL: 0,
      ROUNDOFF: 0,
      ROUNDTYPE: false,
      TOTAL: 0,
      TAXABLE: 0,
      VAT: 0,
      BALANCE: 0,
      CREDIT: 0,
      CASHRECEIVED: 0,
      ISCREDIT: false,
      CREDITENTRY: [],
      CREATEDBY: user?.data.user || '',
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'INVENTORY',
  })

  const { fields: billFields, append: appendBill, remove: removeBill } = useFieldArray({
    control,
    name: 'CREDITENTRY',
  })

  const watchedValues = watch()

  const loadInitialData = useCallback(async () => {
    try {
      const timezone = getTimezoneOffset()
      const response = await apiService.getApi(`invoice/init/${token}/${timezone}/return/${timezone}`)
      
      if (response.success) {
        const data = response.success as {
          customers: Customer[]
          inventory: InventoryItem[]
          company: Company
        }
        setCustomers(data.customers)
        setInventory(data.inventory)
        setCompany(data.company)
        
        setValue('BILLNO', data.company.BILLNO)
        setValue('BILLDATE', data.company.BILLDATE)
        setValue('ROUNDTYPE', data.company.ROUNDTYPE)
      } else {
        toast.error('Failed to load initial data')
      }
    } catch {
      toast.error('An error occurred while loading data')
    } finally {
      setIsLoading(false)
    }
  }, [token, setValue])

  useEffect(() => {
    loadInitialData()
  }, [loadInitialData])

  const loadCreditBills = useCallback(async (customerName: string) => {
    try {
      const response = await apiService.getApi(`invoice/creditbills/return/${customerName}/${token}/create/0`)
      
      if (response.success) {
        setCreditBills(response.success as CreditBill[])
        if (billFields.length === 0) {
          appendBill({ SALESBILLNO: '', SALESID: 0, BALANCE: 0, AMOUNT: 0 })
        }
      } else if (response.error === 'Bills not found') {
        setCreditBills([])
        removeAllBills()
        toast.warning('No credit bills found for this customer')
      } else {
        toast.error('Failed to load credit bills')
      }
    } catch {
      toast.error('An error occurred while loading credit bills')
    }
  }, [token])

  const removeAllBills = useCallback(() => {
    for (let i = billFields.length - 1; i >= 0; i--) {
      removeBill(i)
    }
  }, [billFields.length, removeBill])

  const calculateTotals = useCallback(() => {
    const subtotal = watchedValues.INVENTORY.reduce((sum, item) => sum + (item.amount || 0), 0)
    setValue('SUBTOTAL', subtotal)

    const roundOff = company?.ROUNDTYPE 
      ? calculateRoundOff(subtotal, company.ROUNDTYPE)
      : watchedValues.ROUNDOFF || 0
    setValue('ROUNDOFF', roundOff)

    const total = subtotal + roundOff
    setValue('TOTAL', total)

    const taxable = total / (1 + (company?.VATPERC || 5) / 100)
    const vat = taxable * (company?.VATPERC || 5) / 100
    setValue('VAT', vat)

    const cashReceived = watchedValues.CASHRECEIVED || 0
    const credit = watchedValues.CREDITENTRY.reduce((sum, bill) => sum + (bill.AMOUNT || 0), 0)
    const received = cashReceived + credit

    setValue('BALANCE', total - received)
    setValue('CREDIT', credit)
  }, [watchedValues.INVENTORY, watchedValues.ROUNDOFF, watchedValues.CASHRECEIVED, watchedValues.CREDITENTRY, company, setValue])

  useEffect(() => {
    calculateTotals()
  }, [calculateTotals])

  useEffect(() => {
    if (watchedValues.CUSTOMER && watchedValues.CUSTOMER !== 'Cash') {
      loadCreditBills(watchedValues.CUSTOMER)
    } else {
      setCreditBills([])
      removeAllBills()
    }
  }, [watchedValues.CUSTOMER, loadCreditBills, removeAllBills])

  const getTimezoneOffset = () => {
    const offset = new Date().getTimezoneOffset() / 60
    return offset <= 0 ? `+${(-offset).toFixed(2).replace('.', ':')}` : (-offset).toFixed(2).replace('.', ':')
  }

  const addItem = (index: number) => {
    if (index === fields.length - 1) {
      append({ name: '', qty: 1, rate: 0, amount: 0 })
    }
    setShowAdd(false)
    calculateItemAmount(index)
  }

  const calculateItemAmount = (index: number) => {
    const item = watchedValues.INVENTORY[index]
    if (item) {
      const amount = (item.qty || 0) * (item.rate || 0)
      setValue(`INVENTORY.${index}.amount`, amount)
    }
  }

  const setRate = (index: number) => {
    const itemName = watchedValues.INVENTORY[index]?.name
    if (itemName) {
      const inventoryItem = inventory.find(item => 
        item.NAME.toLowerCase() === itemName.toLowerCase()
      )
      if (inventoryItem) {
        setValue(`INVENTORY.${index}.rate`, inventoryItem.LASTSALEPRICE)
      }
    }
  }

  const removeItem = (index: number) => {
    if (index === fields.length - 1) {
      setShowAdd(true)
    }
    remove(index)
  }

  const addBill = () => {
    appendBill({ SALESBILLNO: '', SALESID: 0, BALANCE: 0, AMOUNT: 0 })
  }

  const setBillData = (index: number, salesId: number) => {
    const bill = creditBills.find(b => b.SALESID === salesId)
    if (bill) {
      setValue(`CREDITENTRY.${index}.SALESBILLNO`, bill.SALESBILLNO)
      setValue(`CREDITENTRY.${index}.SALESID`, bill.SALESID)
      setValue(`CREDITENTRY.${index}.BALANCE`, bill.BALANCE)
      setValue(`CREDITENTRY.${index}.AMOUNT`, Math.min(bill.BALANCE, watchedValues.BALANCE || 0))
    }
  }

  const onSubmit = async (data: ReturnFormData) => {
    try {
      const timezone = getTimezoneOffset()
      const body = {
        ...data,
        CUSTOMER: data.CUSTOMER || 'Cash',
        INVENTORY: data.INVENTORY.map(item => Object.values(item)),
      }

      const response = await apiService.postApi(`invoice/${token}/${timezone}`, body)
      
      if (response.success) {
        if (response.bill) {
          toast.warning(`Bill number changed to ${response.bill}`)
        }
        
        if (company?.PRINT) {
          toast.success('Return created successfully')
          window.open(`/print/return/${data.BILLNO}`, '_blank', 'location=yes,height=570,width=520,scrollbars=yes,status=yes')
        } else {
          toast.success('Return created successfully')
        }
        
        // Reset form
        setValue('INVENTORY', [{ name: '', qty: 1, rate: 0, amount: 0 }])
        setValue('CUSTOMER', '')
        setValue('CASHRECEIVED', 0)
        setValue('ISCREDIT', false)
        removeAllBills()
      } else {
        toast.error(response.error || 'Failed to create return')
      }
    } catch {
      toast.error('An error occurred while creating the return')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading returns form...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">Return Invoice</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Header Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputWithLabel
              label="Invoice No"
              value={watchedValues.BILLNO}
              readOnly
              className="bg-gray-100"
            />
            <InputWithLabel
              label="Date"
              type="date"
              {...register('BILLDATE')}
              error={errors.BILLDATE?.message}
            />
          </div>

          {/* Summary Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <InputWithLabel
              label="Subtotal"
              value={formatCurrency(watchedValues.SUBTOTAL || 0)}
              readOnly
              className="bg-gray-100"
            />
            <InputWithLabel
              label="Total"
              value={formatCurrency(watchedValues.TOTAL || 0)}
              readOnly
              className="bg-blue-100"
            />
            {company?.VAT && (
              <>
                <InputWithLabel
                  label="Taxable"
                  value={formatCurrency(watchedValues.TAXABLE || 0)}
                  readOnly
                  className="bg-gray-100"
                />
                <InputWithLabel
                  label="VAT"
                  value={formatCurrency(watchedValues.VAT || 0)}
                  readOnly
                  className="bg-gray-100"
                />
              </>
            )}
            <InputWithLabel
              label="Balance"
              value={formatCurrency(watchedValues.BALANCE || 0)}
              readOnly
              className="bg-yellow-100"
            />
            <InputWithLabel
              label="Items"
              value={fields.length.toString()}
              readOnly
              className="bg-gray-100"
            />
          </div>

          {/* Customer Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectWithLabel
              label="Customer"
              options={[
                { value: '', label: '-- Select Customer --' },
                { value: 'Cash', label: 'Cash' },
                ...customers.map(customer => ({ value: customer.NAME, label: customer.NAME }))
              ]}
              {...register('CUSTOMER')}
            />
            <div className="flex items-end">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  {...register('ISCREDIT')}
                  className="rounded mr-2"
                />
                <span className="text-sm text-gray-700">Credit Return</span>
              </label>
            </div>
          </div>

          {/* Inventory Section */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Return Items</h2>
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 border border-gray-200 rounded-lg">
                  <div className="md:col-span-2">
                    <SelectWithLabel
                      label={`Item ${index + 1}`}
                      options={[
                        { value: '', label: '-- Select Item --' },
                        ...inventory.map(item => ({ value: item.NAME, label: item.NAME }))
                      ]}
                      {...register(`INVENTORY.${index}.name`)}
                      onChange={(e: { target: { value: string } }) => {
                        setValue(`INVENTORY.${index}.name`, e.target.value)
                        setRate(index)
                        addItem(index)
                      }}
                    />
                  </div>
                  <InputWithLabel
                    label="Qty"
                    type="number"
                    min="0"
                    step="any"
                    {...register(`INVENTORY.${index}.qty`, { valueAsNumber: true })}
                    onChange={(e) => {
                      setValue(`INVENTORY.${index}.qty`, parseFloat(e.target.value) || 0)
                      addItem(index)
                    }}
                  />
                  <InputWithLabel
                    label="Rate"
                    type="number"
                    min="0"
                    step="any"
                    {...register(`INVENTORY.${index}.rate`, { valueAsNumber: true })}
                    onChange={(e) => {
                      setValue(`INVENTORY.${index}.rate`, parseFloat(e.target.value) || 0)
                      addItem(index)
                    }}
                    readOnly={!user?.permission.CHANGERATE}
                    className={!user?.permission.CHANGERATE ? 'bg-gray-100' : ''}
                  />
                  <InputWithLabel
                    label="Amount"
                    value={formatCurrency(watchedValues.INVENTORY[index]?.amount || 0)}
                    readOnly
                    className="bg-gray-100"
                  />
                  <div className="flex items-end">
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeItem(index)}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Credit Bills Section */}
          {watchedValues.ISCREDIT && creditBills.length > 0 && (
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Credit Bills</h2>
              <div className="space-y-4">
                {billFields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border border-gray-200 rounded-lg">
                    <SelectWithLabel
                      label="Sales Bill No"
                      options={[
                        { value: '', label: '-- Select Bill --' },
                        ...creditBills.map(bill => ({ 
                          value: bill.SALESID.toString(), 
                          label: `${bill.SALESBILLNO} (${formatCurrency(bill.BALANCE)})` 
                        }))
                      ]}
                      {...register(`CREDITENTRY.${index}.SALESID`, { valueAsNumber: true })}
                      onChange={(e: { target: { value: string } }) => setBillData(index, parseInt(e.target.value))}
                    />
                    <InputWithLabel
                      label="Bill No"
                      value={watchedValues.CREDITENTRY[index]?.SALESBILLNO || ''}
                      readOnly
                      className="bg-gray-100"
                    />
                    <InputWithLabel
                      label="Balance"
                      value={formatCurrency(watchedValues.CREDITENTRY[index]?.BALANCE || 0)}
                      readOnly
                      className="bg-gray-100"
                    />
                    <InputWithLabel
                      label="Amount"
                      type="number"
                      min="0"
                      step="any"
                      {...register(`CREDITENTRY.${index}.AMOUNT`, { valueAsNumber: true })}
                    />
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addBill}
                >
                  Add Credit Bill
                </Button>
              </div>
            </div>
          )}

          {/* Payment Section */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Payment Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {company?.ISROUND && (
                <div className="flex items-end space-x-2">
                  <InputWithLabel
                    label="Rounding"
                    type="number"
                    step="any"
                    {...register('ROUNDOFF', { valueAsNumber: true })}
                    readOnly={watchedValues.ROUNDTYPE}
                    className={watchedValues.ROUNDTYPE ? 'bg-gray-100' : ''}
                  />
                  <div className="flex items-center space-x-1">
                    <input
                      type="checkbox"
                      {...register('ROUNDTYPE')}
                      className="rounded"
                    />
                  </div>
                </div>
              )}

              <InputWithLabel
                label="Cash Received"
                type="number"
                min="0"
                step="any"
                {...register('CASHRECEIVED', { valueAsNumber: true })}
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button type="submit" className="px-8">
              {company?.PRINT ? 'Save & Print' : 'Save'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
