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

      <!-- Placeholder for sales report content -->
      <div class="bg-white dark:bg-gray-800 midnight:bg-midnight-800 rounded-lg shadow-lg p-6 border border-gray-100 dark:border-gray-700 midnight:border-midnight-700">
        <h3 class="text-xl font-semibold mb-4 text-gray-800 dark:text-white midnight:text-white">Recent Sales</h3>
        <p class="text-gray-600 dark:text-gray-400 midnight:text-gray-400">Sales report list will be implemented here.</p>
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
import { salesApi } from '@/services/api/sales'

const form = ref({
  amount: '',
  branch_id: '',
  sales_date: '',
  input_by_id: '',
  remarks: ''
})

const branches = ref<Branch[]>([])
const users = ref<User[]>([])
const isSubmitting = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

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
    const [branchesRes, usersRes] = await Promise.all([
      branchesApi.getAllBranches(),
      usersApi.getAllUsers()
    ])
    // The API structure varies, try to extract the array correctly
    const branchesData = branchesRes.data as any
    branches.value = branchesData.data || branchesData || []
    
    const usersData = usersRes.data as any
    users.value = usersData.data || usersData || []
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