export interface Stock {
  stock_id: number
  stock_code: string
  stock_name: string
  stock_status: boolean
  category: string
  userid: number
  date_created?: string
  quantity?: number
} 