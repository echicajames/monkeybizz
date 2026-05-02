<template>
  <AppLayout>
    <div class="container mx-auto px-4 py-8">
      <h2 class="text-2xl font-bold mb-8 text-white">Sales Report</h2>
      
      <div class="bg-white dark:bg-gray-800 midnight:bg-midnight-800 rounded-lg shadow-lg p-6 mb-8 border border-gray-100 dark:border-gray-700 midnight:border-midnight-700">
        <h3 class="text-xl font-semibold mb-6 text-gray-800 dark:text-white midnight:text-white flex items-center">
          <svg xmlns="http://www.w3.org/-2000/svg" class="h-6 w-6 mr-2 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Input Daily Sales
        </h3>
        
        <form @submit.prevent="submitSale" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <BaseInput v-model="form.amount" type="number" step="0.01" label="Amount" required placeholder="0.00" id="amount" />
            </div>

            <div>
              <BaseSelect v-model="form.branch_id" :options="branchOptions" label="Branch" required id="branch" />
            </div>

            <div>
              <BaseInput v-model="form.sales_date" type="date" label="Sales Date" required id="sales_date" />
            </div>


            <div>
              <BaseSelect v-model="form.input_by_id" :options="userOptions" label="Input By" required id="input_by_id" />
            </div>

            <div class="md:col-span-2">
              <label for="remarks" class="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300 midnight:text-gray-300">Notes / Remarks</label>
              <textarea 
                id="remarks"
                v-model="form.remarks" 
                class="w-full px-4 py-2 rounded-lg transition-colors duration-200 bg-white/10 border border-gray-300/10 text-gray-900 dark:text-gray-100 midnight:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 midnight:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-800/50 dark:border-gray-600/50 midnight:bg-midnight-700/50 midnight:border-midnight-600/50" 
                rows="3"
                placeholder="Add any additional notes here..."></textarea>
            </div>
          </div>

          <div class="flex items-center justify-end space-x-4 pt-4 border-t border-gray-100 dark:border-gray-700 midnight:border-midnight-700">
            <span v-if="successMessage" aria-live="polite" class="text-green-500 text-sm font-medium">{{ successMessage }}</span>
            <span v-if="errorMessage" aria-live="assertive" class="text-red-500 text-sm font-medium">{{ errorMessage }}</span>
            
            <BaseButton type="submit" :loading="isSubmitting" :disabled="isSubmitting" class="min-w-[120px]">
              <template v-if="!isSubmitting">Save Sale</template>
              <template v-else>Saving...</template>
            </BaseButton>
          </div>
        </form>
      </div>

      <div class="bg-white dark:bg-gray-800 midnight:bg-midnight-800 rounded-lg shadow-lg p-6 border border-gray-100 dark:border-gray-700 midnight:border-midnight-700">
        <h3 class="text-xl font-semibold mb-4 text-gray-800 dark:text-white midnight:text-white">Recent Sales</h3>
        
        <div v-if="groupedRecentSales.length === 0" class="text-gray-600 dark:text-gray-400 midnight:text-gray-400">
          No recent sales recorded.
        </div>
        
        <div v-else class="space-y-6">
          <div v-for="group in groupedRecentSales" :key="group.date">
            <h4 class="text-lg font-bold text-gray-900 dark:text-white midnight:text-white mb-3 border-b border-gray-200 dark:border-gray-700 midnight:border-midnight-600 pb-2">
              {{ formatGroupDate(group.date) }}
            </h4>
            <div class="bg-gray-50 dark:bg-gray-800/40 midnight:bg-midnight-700/40 rounded-lg p-4 border border-gray-100 dark:border-gray-700 midnight:border-midnight-600">
              <ul class="space-y-3">
                <li v-for="sale in group.sales" :key="sale.id" class="flex justify-between items-center text-sm pb-3 last:pb-0 border-b border-gray-200/50 dark:border-gray-700/50 midnight:border-midnight-600/50 last:border-0">
                  <div class="flex flex-col">
                    <span class="font-medium text-gray-900 dark:text-gray-100 text-base">{{ getBranchName(sale.branch_id) }}</span>
                    <span class="text-xs text-gray-500 dark:text-gray-400">Input by: {{ getUserName(sale.input_by_id) }}</span>
                  </div>
                  <div class="flex items-center space-x-4">
                    <span class="text-gray-500 dark:text-gray-400 italic text-xs max-w-[150px] truncate" :title="sale.remarks || ''" v-if="sale.remarks">{{ sale.remarks }}</span>
                    <span class="font-bold text-gray-900 dark:text-white text-base">{{ formatCurrency(sale.amount) }}</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import AppLayout from '@/components/AppLayout.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import { branchesApi, type Branch } from '@/services/api/branches'
import { usersApi, type User } from '@/services/api/users'
import { salesApi, type DailySale } from '@/services/api/sales'

const form = ref({
  amount: '',
  branch_id: '',
  sales_date: '',
  input_by_id: '',
  remarks: ''
})

const branches = ref<Branch[]>([])
const users = ref<User[]>([])
const recentSales = ref<DailySale[]>([])
const isSubmitting = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const getBranchName = (id: number) => branches.value.find(b => b.branch_id === id)?.name || 'Unknown'
const getUserName = (id: number) => users.value.find(u => u.id === id)?.name || 'Unknown'

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(amount)
}

const formatGroupDate = (dateString: string) => {
  // Use UTC to prevent timezone shifts
  const date = new Date(`${dateString}T00:00:00Z`)
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date)
}

const groupedRecentSales = computed(() => {
  const groups = new Map<string, DailySale[]>()
  
  // recentSales is assumed to be ordered descending by date from the API
  recentSales.value.forEach(sale => {
    const dateKey = sale.sales_date
    if (!groups.has(dateKey)) {
      groups.set(dateKey, [])
    }
    groups.get(dateKey)!.push(sale)
  })
  
  return Array.from(groups.entries()).map(([date, sales]) => ({
    date,
    sales
  }))
})

const branchOptions = computed(() => {
  return branches.value.map(b => ({
    id: b.branch_id,
    name: b.name
  }))
})

const userOptions = computed(() => {
  return users.value.map(u => ({
    id: u.id,
    name: u.name
  }))
})

const fetchData = async () => {
  try {
    const today = new Date().toISOString().split('T')[0]
    const [branchesRes, usersRes, salesRes] = await Promise.all([
      branchesApi.getAllBranches(),
      usersApi.getAllUsers(),
      salesApi.getDailySales({ inserted_date: today }) // Fetch only sales inserted today
    ])
    // The API structure varies, try to extract the array correctly
    const branchesData = branchesRes.data as any
    branches.value = branchesData.data || branchesData || []
    
    const usersData = usersRes.data as any
    users.value = usersData.data || usersData || []

    const salesData = salesRes.data as any
    recentSales.value = salesData.data || salesData || []
  } catch (error) {
    console.error('Failed to fetch options for the form', error)
  }
}

const submitSale = async () => {
  isSubmitting.value = true
  successMessage.value = ''
  errorMessage.value = ''
  
  try {
    await salesApi.createDailySale({
      amount: Number(form.value.amount),
      branch_id: Number(form.value.branch_id),
      sales_date: form.value.sales_date,
      input_by_id: Number(form.value.input_by_id),
      remarks: form.value.remarks
    })
    
    successMessage.value = 'Daily sale recorded successfully!'
    
    // Refresh the recent sales list seamlessly
    const today = new Date().toISOString().split('T')[0]
    const salesRes = await salesApi.getDailySales({ inserted_date: today })
    const salesData = salesRes.data as any
    recentSales.value = salesData.data || salesData || []
    
    // Reset form
    form.value = {
      amount: '',
      branch_id: '',
      sales_date: '',
      input_by_id: '',
      remarks: ''
    }
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Failed to record daily sale.'
  } finally {
    isSubmitting.value = false
    
    // Clear messages after a few seconds
    if (successMessage.value) {
      setTimeout(() => { successMessage.value = '' }, 3000)
    }
  }
}

onMounted(() => {
  fetchData()
})
</script>