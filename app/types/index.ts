export interface User {
  data: {
    user: string
    name: string
    cmpName: string
    start: string
  }
  permission: {
    DASHBOARD: boolean
    ITEMCREATION: boolean
    CHANGERATE: boolean
    ISCREDIT: boolean
    CREDITENTRY: boolean
    CURREDIT: boolean
    PREVEDIT: boolean
  }
}

export interface Company {
  BILLDATE: string
  BILLNO: string
  VAT: boolean
  VATPERC: number
  ITEMDISC: boolean
  ITEMDISCPERC: boolean
  DISCOUNT: boolean
  DISCPERC: boolean
  ISROUND: boolean
  ROUNDTYPE: boolean
  ROUNDMETHOD: number
  ISCARD: boolean
  ISGIFT: boolean
  PRINT: boolean
  BASE_DECIMAL: number
  PREVDATE: string
  CURRDATE: string
}

export interface Customer {
  NAME: string
  MOBILE?: string
}

export interface InventoryItem {
  NAME: string
  LASTSALEPRICE: number
}

export interface SalesItem {
  name: string
  qty: number
  rate: number
  discount: number
  discType: boolean
  amount: number
}

export interface SalesForm {
  BILLTYPE: string
  BILLNO: string
  BILLDATE: string
  CUSTOMER: string
  MOBILE?: string
  INVENTORY: SalesItem[]
  SUBTOTAL: number
  DISCOUNT: number
  DISCTYPE: boolean
  ROUNDOFF: number
  ROUNDTYPE: boolean
  TOTAL: number
  TAXABLE: number
  VAT: number
  BALANCE: number
  CASH: number
  CASHRECEIVED: number
  CARD: number
  CARDNO?: string
  GIFT: number
  CREDIT: number
  CREATEDBY: string
}

export interface ReturnItem {
  name: string
  qty: number
  rate: number
  amount: number
}

export interface CreditBill {
  SALESBILLNO: string
  SALESID: number
  BALANCE: number
  AMOUNT: number
}

export interface ReturnForm {
  BILLTYPE: string
  BILLNO: string
  BILLDATE: string
  CUSTOMER: string
  INVENTORY: ReturnItem[]
  SUBTOTAL: number
  ROUNDOFF: number
  ROUNDTYPE: boolean
  TOTAL: number
  TAXABLE: number
  VAT: number
  BALANCE: number
  CREDIT: number
  CASHRECEIVED: number
  ISCREDIT: boolean
  CREDITENTRY: CreditBill[]
  CREATEDBY: string
}

export interface DashboardData {
  company: Company
  customers: Customer[]
  inventory: InventoryItem[]
}

export interface ChartData {
  barChart: Array<{
    NAME: string
    CASH: number
    CARD?: number
    CREDIT?: number
    GIFT?: number
  }>
  pieChart: {
    CASH: number
    CARD?: number
    CREDIT?: number
    GIFT?: number
  }
}

export interface SalesData {
  BILLDATE: string
  BILLNO: string
  CUSTOMER: string
  MOBILE?: string
  TOTAL: number
  CASH: number
  CARD?: number
  CREDIT?: number
  GIFT?: number
  SALESID: number
}

export interface ApiResponse<T = unknown> {
  success?: T
  error?: string
  bill?: string
}
