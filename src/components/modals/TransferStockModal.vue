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
      <!-- <pre>
        stock {{ stock }}
        form {{ form }}
        state {{ state.form }}
      </pre> -->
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
import { useRoute } from 'vue-router';
import { useBranchesStore } from '@/stores/branches'
const branchStore = useBranchesStore();
const route = useRoute();

const props = defineProps<{
  from?: number;
  show: boolean;
  stock: Stock;
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'transfer', data: { stock_id?: number, from_branch: number, to_branch: number; quantity: number; transferBy: string }): void
}>()

interface MappedBranch {
  id: number
  name: string
}

const stock = computed(() => props.stock)
const currentBranchId = computed(() => Number(route.params.locationId));

const branches = computed<MappedBranch[]>(() =>
   branchStore.branches
   .filter(branch => branch.branch_id !== currentBranchId.value)
   .map(branch => ({
    id: branch.branch_id,
    name: branch.name,
  })) 
);

const persons = [
  { id: 'james.user', name: 'James' },
  { id: 'peter.user', name: 'Peter' },
]

const form = ref({
  stock_id: stock.value?.stock_id,
  from: props.from ?? 1,
  location: 0,
  quantity: 1,
  transferBy: ''
})

const isFormValid = computed(() => {
  return (
    form.value.stock_id &&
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
    stock_id: props.stock?.stock_id,
    from: 1,
    location: 0,
    quantity: 1,
    transferBy: ''
  }
}

const handleSubmit = () => {
  if (isFormValid.value) {
    emit('transfer', {
      stock_id: stock.value?.stock_id,
      from_branch: form.value.from,
      to_branch: Number(form.value.location),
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