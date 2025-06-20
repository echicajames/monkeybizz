<template>
  <Modal
    :is-open="show"
    title="Transfer Stock"
    @close="handleClose"
  >
    <div class="space-y-4">
      <div>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          Transferring stock: <span class="font-medium text-gray-900 dark:text-white">{{ stock?.stock_name }}</span>
        </p>
      </div>
      <BaseSelect
        v-model="form.location"
        :options="branches"
        label="Transfer to Location"
        placeholder="Select Location"
        required
      />
      <BaseInput
        v-model="form.quantity"
        type="number"
        label="Quantity to Transfer"
        :min="1"
        :max="stock?.quantity"
        required
      />
      <BaseSelect
        v-model="form.transferBy"
        :options="persons"
        label="Transfer By"
        placeholder="Select Person"
        required
      />
      <div class="flex justify-end space-x-3 mt-4">
        <BaseButton
          @click="handleClose"
          variant="outline"
        >
          Cancel
        </BaseButton>
        <BaseButton
          @click="handleSubmit"
          :disabled="!isFormValid"
        >
          Transfer
        </BaseButton>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Modal from '@/components/common/Modal.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import type { Stock } from '@/types/Stock'

import { useBranchesStore } from '@/stores/branches'
const branchStore = useBranchesStore();

const props = defineProps<{
  show: boolean
  stock: Stock | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'transfer', data: { location: string; quantity: number; transferBy: string }): void
}>()

interface MappedBranch {
  id: number
  name: string
}

const branches = computed<MappedBranch[]>(() =>
   branchStore.branches.map(branch => ({
    id: branch.branch_id,
    name: branch.name,
})) );

const persons = [
  { id: 'james.user', name: 'James' },
  { id: 'peter.user', name: 'Peter' },
]

const form = ref({
  location: '',
  quantity: 1,
  transferBy: ''
})

const isFormValid = computed(() => {
  return (
    form.value.location &&
    form.value.quantity > 0 &&
    props.stock &&
    // form.value.quantity <= props.stock.quantity &&
    form.value.transferBy
  )
})

const handleClose = () => {
  emit('close')
  // Reset form
  form.value = {
    location: '',
    quantity: 1,
    transferBy: ''
  }
}

const handleSubmit = () => {
  if (isFormValid.value) {
    emit('transfer', {
      location: form.value.location,
      quantity: form.value.quantity,
      transferBy: form.value.transferBy
    })
    handleClose()
  }
}

onMounted(async () => {
  if(!branchStore.branches.length) {
    await branchStore.fetchBranches();
  }
})
</script> 