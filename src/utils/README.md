# Utils Directory

This directory contains reusable utilities and services for the application.

## Stock Transfer Utility

The `stockTransfer.ts` file provides a reusable service for handling stock transfers between branches.

### Features

- **StockTransferService**: A class-based service that handles the core transfer logic
- **useStockTransfer**: A Vue composable that provides reactive state management for transfers
- **Input validation**: Validates transfer data before processing
- **Error handling**: Comprehensive error handling with detailed error messages
- **Transfer history**: Ability to retrieve transfer history for specific stocks

### Usage Examples

#### Basic Transfer

```typescript
import { useStockTransfer } from '@/utils'

const { transferStock, isTransferring, transferError } = useStockTransfer()

const handleTransfer = async () => {
  const result = await transferStock({
    stock_id: 1,
    from_branch: 2,
    to_branch: 3,
    quantity: 10,
    transferBy: 'John Doe',
    reason: 'Restocking branch 3'
  })

  if (result.success) {
    console.log('Transfer successful!')
  } else {
    console.error('Transfer failed:', result.error)
  }
}
```

#### Using the Service Directly

```typescript
import { StockTransferService } from '@/utils'

const transferService = new StockTransferService()

const result = await transferService.transferStock({
  stock_id: 1,
  from_branch: 2,
  to_branch: 3,
  quantity: 10,
  transferBy: 'John Doe'
})
```

#### Getting Transfer History

```typescript
import { useStockTransfer } from '@/utils'

const { getTransferHistory } = useStockTransfer()

const history = await getTransferHistory(1) // Get history for stock_id 1
const branchHistory = await getTransferHistory(1, 2) // Get history for stock_id 1 in branch 2
```

### Data Structure

#### TransferStockData Interface

```typescript
interface TransferStockData {
  stock_id: number
  from_branch: number
  to_branch: number
  quantity: number
  transferBy: string
  reason?: string
}
```

#### TransferResult Interface

```typescript
interface TransferResult {
  success: boolean
  outTransaction?: any
  inTransaction?: any
  error?: string
}
```

### Benefits

1. **Reusability**: Can be used across different components and views
2. **Separation of Concerns**: Business logic is separated from UI components
3. **Type Safety**: Full TypeScript support with proper interfaces
4. **Error Handling**: Centralized error handling and validation
5. **Testability**: Easy to unit test the transfer logic
6. **Maintainability**: Single source of truth for transfer operations

### Future Enhancements

- Add support for bulk transfers
- Implement transfer approval workflows
- Add transfer notifications
- Support for transfer templates
- Integration with audit logging 