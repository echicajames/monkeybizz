import { ref, readonly } from 'vue'
import { useInventory } from '@/composables/useInventory'
import type { CreateInventoryData } from '@/services/api/inventory'

export interface TransferStockData {
  stock_id: number
  from_branch: number
  to_branch: number
  quantity: number
  transferBy: string
  reason?: string
}

export interface TransferResult {
  success: boolean
  outTransaction?: any
  inTransaction?: any
  error?: string
}

/**
 * Stock Transfer Service
 * Handles the logic for transferring stock between branches
 * Creates stock_out transaction at source branch and stock_in transaction at destination branch
 */
export class StockTransferService {
  private inventoryService = useInventory()

  // /**
  //  * Transfer stock from one branch to another
  //  * @param data - Transfer data including stock_id, branches, quantity, and transfer details
  //  * @returns Promise<TransferResult> - Result of the transfer operation
  //  */
  // async transferStock(data: TransferStockData): Promise<TransferResult> {
  //   try {
  //     const { stock_id, from_branch, to_branch, quantity, transferBy, reason = 'Stock transfer' } = data

  //     // Validate input
  //     if (!this.validateTransferData(data)) {
  //       return {
  //         success: false,
  //         error: 'Invalid transfer data provided'
  //       }
  //     }

  //     // Create stock out transaction at source branch
  //     const outTransaction: CreateInventoryData = {
  //       branch_id: from_branch,
  //       stock_id,
  //       quantity,
  //       type: 'stock_out',
  //       reason: `${reason} - Transfer to branch ${to_branch}`,
  //       status: true,
  //       tag: `${transferBy}, stock, inventory, transfer_out`
  //     }

  //     const outResult = await this.inventoryService.createInventory(outTransaction)

  //     // Create stock in transaction at destination branch
  //     const inTransaction: CreateInventoryData = {
  //       branch_id: to_branch,
  //       stock_id,
  //       quantity,
  //       type: 'stock_in',
  //       reason: `${reason} - Transfer from branch ${from_branch}`,
  //       status: true,
  //       tag: `${transferBy}, stock, inventory, transfer_in`
  //     }

  //     const inResult = await this.inventoryService.createInventory(inTransaction)

  //     return {
  //       success: true,
  //       outTransaction: outResult,
  //       inTransaction: inResult
  //     }

  //   } catch (error: any) {
  //     console.error('Stock transfer failed:', error)
  //     return {
  //       success: false,
  //       error: error.message || 'Transfer failed'
  //     }
  //   }
  // }

  /**
   * Validate transfer data before processing
   * @param data - Transfer data to validate
   * @returns boolean - Whether the data is valid
   */
  private validateTransferData(data: TransferStockData): boolean {
    const { stock_id, from_branch, to_branch, quantity, transferBy } = data

    // Check required fields
    if (!stock_id || !from_branch || !to_branch || !quantity || !transferBy) {
      return false
    }

    // Check for valid quantity
    if (quantity <= 0) {
      return false
    }

    // Check that source and destination are different
    if (from_branch === to_branch) {
      return false
    }

    return true
  }

  /**
   * Get transfer history for a specific stock
   * @param stockId - ID of the stock to get transfer history for
   * @param branchId - Optional branch filter
   * @returns Promise<any[]> - Array of transfer transactions
   */
  async getTransferHistory(stockId: number, branchId?: number): Promise<any[]> {
    try {
      const filters = {
        stock_id: stockId,
        ...(branchId && { branch_id: branchId })
      }
      
      const result = await this.inventoryService.getAllInventory(filters)
      
      // Filter for transfer transactions
      if (!result) return []
      
      return (result as any[]).filter((item: any) => 
        item.tag?.includes('transfer_in') || item.tag?.includes('transfer_out')
      )
    } catch (error) {
      console.error('Failed to get transfer history:', error)
      return []
    }
  }
}

/**
 * Composable for using stock transfer functionality
 * Provides a reactive interface to the StockTransferService
 */
export function useStockTransfer() {
  const transferService = new StockTransferService()
  const isTransferring = ref(false)
  const transferError = ref<string | null>(null)

  // async function transferStock(data: TransferStockData): Promise<TransferResult> {
  //   isTransferring.value = true
  //   transferError.value = null

  //   try {
  //     const result = await transferService.transferStock(data)
      
  //     if (!result.success) {
  //       transferError.value = result.error || 'Transfer failed'
  //     }

  //     return result
  //   } catch (error: any) {
  //     transferError.value = error.message || 'Transfer failed'
  //     return {
  //       success: false,
  //       error: transferError.value || 'Transfer failed'
  //     }
  //   } finally {
  //     isTransferring.value = false
  //   }
  // }

  async function getTransferHistory(stockId: number, branchId?: number) {
    return await transferService.getTransferHistory(stockId, branchId)
  }

  return {
    // transferStock,
    getTransferHistory,
    isTransferring: readonly(isTransferring),
    transferError: readonly(transferError)
  }
} 