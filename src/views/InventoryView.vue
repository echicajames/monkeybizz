<template>
  <AppLayout>
    <div class="container mx-auto px-4">
      <div class="mb-6 flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-white">Inventory Management</h1>
          <p v-if="isBranchView && branchName" class="text-gray-400 mt-1">{{ branchName }}</p>
        </div>
        <BaseButton
          @click="showCreateModal = true"
        >
          Create Stock
        </BaseButton>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
        {{ error }}
      </div>
      
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-4">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-indigo-600"></div>
        <p class="mt-2 text-gray-400">Loading stocks...</p>
      </div>

      <!-- Data Table -->
      <DataTable
        v-else
        :columns="columns"
        :data="stocks"
        :search-placeholder="'Search stocks...'"
        @row-click="handleRowClick"
        @action-click="handleActionClick"
      >
        <template #actions="{ item }">
          <div class="flex space-x-2">
            <BaseButton
              v-if="isBranchView"
              @click="(e: MouseEvent) => {
                e.stopPropagation();
                handleActionClick({ item, action: 'inventory' });
              }"
              variant="primary"
              size="sm"
            >
              Inventory
            </BaseButton>

            <BaseButton
              @click="(e: MouseEvent) => {
                e.stopPropagation();
                handleActionClick({ item, action: 'transfer' });
              }"
              variant="secondary"
              size="sm"
            >
              Transfer Stock
            </BaseButton>
            <BaseButton
              @click="(e: MouseEvent) => {
                e.stopPropagation();
                handleActionClick({ item, action: 'purchase' });
              }"
              variant="secondary"
              size="sm"
            >
              Purchase Stock
            </BaseButton>
          </div>
        </template>
      </DataTable>

      <!-- Create Stock Modal -->
      <Modal
        :is-open="showCreateModal"
        title="Create New Stock"
        @close="showCreateModal = false"
      >
        <StockForm
          @save="handleCreateStock"
          @cancel="showCreateModal = false"
        />
      </Modal>

      <div v-if="selectedStock">
        <!-- Transfer Stock Modal -->
        <TransferStockModal
          :show="showTransferModal"
          :stock="selectedStock"
          @close="showTransferModal = false"
          @transfer="handleTransferSubmit"
        />
         <!-- Purchase Stock Modal -->
        <PurchaseStockModal
          :show="showPurchaseModal"
          :stock="selectedStock"
          @close="showPurchaseModal = false"
          @purchase="handlePurchaseSubmit"
        />
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import DataTable from '@/components/common/DataTable.vue'
import Modal from '@/components/common/Modal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import StockForm from '@/components/stock/StockForm.vue'
import TransferStockModal from '@/components/modals/TransferStockModal.vue'
import PurchaseStockModal from '@/components/modals/PurchaseStockModal.vue'
import AppLayout from '@/components/AppLayout.vue'
import { useInventoryStore } from '@/stores/inventory'
import { useBranchesStore } from '@/stores/branches'
import type { Stock, CreateStockData } from '@/services/api/stocks'
import type { CreateInventoryData } from '@/services/api/inventory'
import type { Branch } from '@/services/api/branches'
import { useInventory } from '@/composables/useInventory'

const router = useRouter()
const route = useRoute()
const inventoryStore = useInventoryStore()
const branchesStore = useBranchesStore()
const { createInventory } = useInventory();

const showCreateModal = ref(false)
const showTransferModal = ref(false)
const showPurchaseModal = ref(false)
const selectedStock = ref<Stock | null>(null)

// Check if we're in a branch-specific view
const isBranchView = computed(() => route.params.locationId !== undefined)
const locationId = computed(() => isBranchView.value ? Number(route.params.locationId) : null)

// Use store's state directly
const stocks = computed(() => inventoryStore.stocks)
const loading = computed(() => inventoryStore.loading)
const error = computed(() => inventoryStore.error)

// Get branch name if in branch view
const branchName = computed(() => {
  if (!isBranchView.value || !locationId.value) return ''
  const branch = branchesStore.branches.find(b => b.branch_id === locationId.value)
  return branch?.name || ''
})

interface Column {
  key: string
  label: string
  type?: 'action'
}

const columns: Column[] = [
  { key: 'stock_code', label: 'Stock Code' },
  { key: 'stock_name', label: 'Stock Name' },
  { key: 'category', label: 'Category' },
  { key: 'stock_status', label: 'Status' },
  { key: 'actions', label: 'Actions', type: 'action' }
]

const handleRowClick = (stock: Stock) => {
  router.push(`/inventory/${stock.stock_id}`)
}

const handleCreateStock = async (stockData: CreateStockData) => {
  console.log(stockData);
  try {
    await inventoryStore.createStock({
      ...stockData,
      userid: 1 // Replace with actual logged-in user ID
    })
    showCreateModal.value = false
  } catch (err) {
    // Error is handled in the store
  }
}

const handleActionClick = ({ item, action }: { item: Stock; action: string }) => {
  selectedStock.value = item
  if(!selectedStock.value) return;
  if (action === 'transfer') {
    showTransferModal.value = true
  } else if (action === 'purchase') {
    showPurchaseModal.value = true
  } else if (action === 'inventory') {
    router.push(`/inventory/${locationId.value}/${item.stock_id}`)
  }
}

const handleTransferSubmit = async (
  data: { 
    stock_id?: number, 
    from_branch: number, 
    to_branch: number,
    quantity: number, 
    transferBy: string 
  }) => {
  if (selectedStock.value) {
    try {

      /**
       * Need to optimize
       * Create a logic that will handle the in and out process.
       */

      // stock out logic
      const inventoryTransactionOut: CreateInventoryData = {
        branch_id: data.from_branch,
        stock_id: 1,
        quantity: data.quantity,
        type: 'stock_out',
        reason: 'test',
        status: true,
        tag: `${data.transferBy}, stock, inventory`
      }
      await createInventory(inventoryTransactionOut);

      // stock in logic
      const inventoryTransactionIn: CreateInventoryData = {
        branch_id: data.to_branch,
        stock_id: 1,
        quantity: data.quantity,
        type: 'stock_in',
        reason: 'test',
        status: true,
        tag: `${data.transferBy}, stock, inventory`
      }

      await createInventory(inventoryTransactionIn);
      alert('stock transferred!');
      showTransferModal.value = false
    } catch (err) {
      console.log('Error: ', err)
    }
  }
}

const handlePurchaseSubmit = async (data: { date: string; location: string; quantity: number; price: number; inputBy: string }) => {
  if (selectedStock.value) {
    try {
      await inventoryStore.updateStock(selectedStock.value.stock_id, {
        stock_status: true, // Update with actual purchase logic
        // Add purchase-specific fields here
      })
      showPurchaseModal.value = false
    } catch (err) {
      // Error is handled in the store
    }
  }
}

// Fetch stocks when component mounts
onMounted(async () => {
  if (isBranchView.value && locationId.value) {
    // Ensure we have branch data
    const branch = branchesStore.branches.find(b => b.branch_id === locationId.value)
    if (!branch) {
      await branchesStore.getBranchById(locationId.value)
    }
  }
  inventoryStore.fetchStocks()
})

watch(selectedStock, (newVal, oldVal) => {
  
});
</script> 