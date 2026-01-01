'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/contexts/AuthContext'
import { apiService } from '@/lib/api'
import { InventoryItem, Company } from '@/types'
import { formatCurrency, calculateRoundOff } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { InputWithLabel } from '@/components/ui/input-with-label'
import { SelectWithLabel } from '@/components/ui/select-with-label'
import { toast } from 'sonner'

const salesItemSchema = z.object({
  name: z.string().min(1, 'Item name is required'),
  qty: z.number().min(0, 'Quantity must be positive'),
  rate: z.number().min(0, 'Rate must be positive'),
  discount: z.number().min(0, 'Discount must be positive'),
  discType: z.boolean(),
  amount: z.number(),
})

const salesFormSchema = z.object({
  BILLTYPE: z.string(),
  BILLNO: z.string().min(1, 'Bill number is required'),
  BILLDATE: z.string().min(1, 'Bill date is required'),
  CUSTOMER: z.string(),
  MOBILE: z.string().optional(),
  INVENTORY: z.array(salesItemSchema),
  SUBTOTAL: z.number(),
  DISCOUNT: z.number().min(0),
  DISCTYPE: z.boolean(),
  ROUNDOFF: z.number(),
  ROUNDTYPE: z.boolean(),
  TOTAL: z.number(),
  TAXABLE: z.number(),
  VAT: z.number(),
  BALANCE: z.number(),
  CASH: z.number(),
  CASHRECEIVED: z.number().min(0),
  CARD: z.number().min(0),
  CARDNO: z.string().optional(),
  GIFT: z.number().min(0),
  CREDIT: z.number().min(0),
  CREATEDBY: z.string(),
})

type SalesFormData = z.infer<typeof salesFormSchema>

export default function SalesPage() {
  const { user, token } = useAuth()
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [company, setCompany] = useState<Company | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SalesFormData>({
    resolver: zodResolver(salesFormSchema),
    defaultValues: {
      BILLTYPE: 'sales',
      CUSTOMER: 'Cash',
      INVENTORY: [{ name: '', qty: 1, rate: 0, discount: 0, discType: false, amount: 0 }],
      SUBTOTAL: 0,
      DISCOUNT: 0,
      DISCTYPE: false,
      ROUNDOFF: 0,
      ROUNDTYPE: false,
      TOTAL: 0,
      TAXABLE: 0,
      VAT: 0,
      BALANCE: 0,
      CASH: 0,
      CASHRECEIVED: 0,
      CARD: 0,
      GIFT: 0,
      CREDIT: 0,
      CREATEDBY: user?.data.user || '',
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'INVENTORY',
  })

  const watchedValues = watch()

  const loadInitialData = useCallback(async () => {
    try {
      const timezone = getTimezoneOffset()
      const response = await apiService.getApi(`invoice/init/${token}/${timezone}/sales/${timezone}`)
      
      if (response.success) {
        const data = response.success as {
          inventory: InventoryItem[]
          company: Company
        }
        setInventory(data.inventory)
        setCompany(data.company)
        
        setValue('BILLNO', data.company.BILLNO)
        setValue('BILLDATE', data.company.BILLDATE)
        setValue('DISCTYPE', data.company.DISCPERC)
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

  const getTimezoneOffset = () => {
    const offset = new Date().getTimezoneOffset() / 60
    return offset <= 0 ? `+${(-offset).toFixed(2).replace('.', ':')}` : (-offset).toFixed(2).replace('.', ':')
  }

  const calculateTotals = useCallback(() => {
    const subtotal = watchedValues.INVENTORY.reduce((sum, item) => sum + (item.amount || 0), 0)
    setValue('SUBTOTAL', subtotal)

    const discount = watchedValues.DISCTYPE 
      ? (subtotal * watchedValues.DISCOUNT) / 100 
      : watchedValues.DISCOUNT || 0

    const totalBeforeRound = subtotal - discount
    const roundOff = company?.ROUNDTYPE 
      ? calculateRoundOff(totalBeforeRound, company.ROUNDTYPE)
      : watchedValues.ROUNDOFF || 0

    const total = totalBeforeRound + roundOff
    setValue('TOTAL', total)

    const taxable = total / (1 + (company?.VATPERC || 5) / 100)
    const vat = taxable * (company?.VATPERC || 5) / 100

    setValue('TAXABLE', taxable)
    setValue('VAT', vat)

    const cashReceived = watchedValues.CASHRECEIVED || 0
    const card = watchedValues.CARD || 0
    const credit = watchedValues.CREDIT || 0
    const gift = watchedValues.GIFT || 0
    const received = cashReceived + card + credit + gift

    setValue('BALANCE', total - received)
    setValue('CASH', total - (card + credit + gift))
  }, [watchedValues.INVENTORY, watchedValues.DISCOUNT, watchedValues.DISCTYPE, watchedValues.ROUNDOFF, watchedValues.CASHRECEIVED, watchedValues.CARD, watchedValues.CREDIT, watchedValues.GIFT, company, setValue])

  useEffect(() => {
    calculateTotals()
  }, [calculateTotals])

  const addItem = (index: number) => {
    if (index === fields.length - 1) {
      append({ name: '', qty: 1, rate: 0, discount: 0, discType: false, amount: 0 })
    }
    calculateItemAmount(index)
  }

  const calculateItemAmount = (index: number) => {
    const item = watchedValues.INVENTORY[index]
    if (item) {
      const amount = (item.qty || 0) * (item.rate || 0)
      const discount = item.discType 
        ? amount * (item.discount || 0) / 100 
        : item.discount || 0
      const finalAmount = amount - discount
      
      setValue(`INVENTORY.${index}.amount`, finalAmount)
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
    remove(index)
  }

  const onSubmit = async (data: SalesFormData) => {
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
          toast.error(`Bill number changed to ${response.bill}`)
        }
        
        if (company?.PRINT) {
          toast.success('Bill created successfully')
          // Open print window
          window.open(`/print/sales/${data.BILLNO}`, '_blank', 'location=yes,height=570,width=520,scrollbars=yes,status=yes')
        } else {
          toast.success('Bill created successfully')
        }
        
        // Reset form
        setValue('INVENTORY', [{ name: '', qty: 1, rate: 0, discount: 0, discType: false, amount: 0 }])
        setValue('CUSTOMER', 'Cash')
        setValue('MOBILE', '')
        setValue('CASHRECEIVED', 0)
        setValue('CARD', 0)
        setValue('CREDIT', 0)
        setValue('GIFT', 0)
      } else {
        toast.error(response.error || 'Failed to create bill')
      }
    } catch {
      toast.error('An error occurred while creating the bill')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading sales form...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">Sales Invoice</h1>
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
              label={watchedValues.BALANCE && watchedValues.BALANCE >= 0 ? 'Pending' : 'Balance'}
              value={formatCurrency(watchedValues.BALANCE || 0)}
              readOnly
              className={watchedValues.BALANCE && watchedValues.BALANCE >= 0 ? 'bg-blue-100' : 'bg-yellow-100'}
            />
            <InputWithLabel
              label="Items"
              value={fields.length.toString()}
              readOnly
              className="bg-gray-100"
            />
          </div>

          {/* Inventory Section */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Inventory Details</h2>
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 border border-gray-200 rounded-lg">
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
                  {company?.ITEMDISC && (
                    <div className="flex items-end space-x-2">
                      <InputWithLabel
                        label="Disc"
                        type="number"
                        min="0"
                        step="any"
                        {...register(`INVENTORY.${index}.discount`, { valueAsNumber: true })}
                        onChange={(e) => {
                          setValue(`INVENTORY.${index}.discount`, parseFloat(e.target.value) || 0)
                          addItem(index)
                        }}
                      />
                      <div className="flex items-center space-x-1">
                        <span className="text-sm">%</span>
                        <input
                          type="checkbox"
                          {...register(`INVENTORY.${index}.discType`)}
                          onChange={(e) => {
                            setValue(`INVENTORY.${index}.discType`, e.target.checked)
                            addItem(index)
                          }}
                          className="rounded"
                        />
                      </div>
                    </div>
                  )}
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

          {/* Payment Section */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Payment Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {company?.DISCOUNT && (
                <div className="flex items-end space-x-2">
                  <InputWithLabel
                    label="Discount"
                    type="number"
                    min="0"
                    step="any"
                    {...register('DISCOUNT', { valueAsNumber: true })}
                  />
                  <div className="flex items-center space-x-1">
                    <span className="text-sm">%</span>
                    <input
                      type="checkbox"
                      {...register('DISCTYPE')}
                      className="rounded"
                    />
                  </div>
                </div>
              )}
              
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
                label="Cash"
                type="number"
                min="0"
                step="any"
                {...register('CASHRECEIVED', { valueAsNumber: true })}
              />

              {company?.ISCARD && (
                <InputWithLabel
                  label="Card"
                  type="number"
                min="0"
                step="any"
                {...register('CARD', { valueAsNumber: true })}
                />
              )}

              {user?.permission.ISCREDIT && user?.permission.CREDITENTRY && (
                <InputWithLabel
                  label="Credit"
                  type="number"
                  min="0"
                  step="any"
                  {...register('CREDIT', { valueAsNumber: true })}
                />
              )}

              {company?.ISGIFT && (
                <InputWithLabel
                  label="Gift"
                  type="number"
                  min="0"
                  step="any"
                  {...register('GIFT', { valueAsNumber: true })}
                />
              )}
            </div>

            {/* Customer Section */}
            {watchedValues.CREDIT && watchedValues.CREDIT > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <InputWithLabel
                  label="Customer Name *"
                  {...register('CUSTOMER')}
                  required={watchedValues.CREDIT > 0}
                />
                <InputWithLabel
                  label="Mobile No. *"
                  type="tel"
                  {...register('MOBILE')}
                  required={watchedValues.CREDIT > 0}
                />
              </div>
            )}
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
