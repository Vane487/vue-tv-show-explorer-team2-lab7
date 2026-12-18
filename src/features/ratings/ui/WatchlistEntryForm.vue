<script setup lang="ts">
import { ref } from 'vue'
import { useField, useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import {
  WATCHLIST_STATUS_LABELS,
  useWatchlistStore,
  type WatchlistStatus,
} from '../../../entities/watchlist'
import { AppButton } from '../../../shared/ui/AppButton'
import {
  watchlistEntryFormSchema,
  type WatchlistEntryFormValues,
} from '../model/schemas'

const watchlistStore = useWatchlistStore()
const successMessage = ref('')
const statusOptions: WatchlistStatus[] = ['planned', 'watching', 'completed']

const { handleSubmit, errors, resetForm, isSubmitting } = useForm<WatchlistEntryFormValues>({
  validationSchema: toTypedSchema(watchlistEntryFormSchema),
  initialValues: {
    showId: 82,
    status: 'planned',
    note: '',
  },
})

const { value: showId } = useField<number>('showId')
const { value: status } = useField<WatchlistStatus>('status')
const { value: note } = useField<string>('note')

const onSubmit = handleSubmit(async (values) => {
  successMessage.value = ''
  await watchlistStore.addOrUpdateWatchlist({
    showId: values.showId,
    status: values.status,
    note: values.note,
  })
  successMessage.value = `Серіал #${values.showId} оновлено (${WATCHLIST_STATUS_LABELS[values.status]}).`
  resetForm({
    values: {
      showId: values.showId,
      status: values.status,
      note: '',
    },
  })
})
</script>

<template>
  <form
      class="entry-form"
      novalidate
      @submit="onSubmit"
  >
    <div class="entry-form__head">
      <h2 class="entry-form__title">
        Додати або оновити у Watchlist
      </h2>
      <p class="entry-form__desc">
        Встановіть статус перегляду та додайте власну нотатку для серіалу.
      </p>
    </div>

    <div class="entry-form__row">
      <label class="entry-form__field">
        <span class="entry-form__label">
          ID серіалу (TVmaze)
        </span>
        <input
            v-model="showId"
            class="entry-form__input"
            type="number"
            min="1"
            placeholder="Наприклад, 82"
        >
        <span
            v-if="errors.showId"
            class="entry-form__error"
        >
          {{ errors.showId }}
        </span>
      </label>

      <label class="entry-form__field">
        <span class="entry-form__label">
          Статус перегляду
        </span>
        <select
            v-model="status"
            class="entry-form__select"
        >
          <option
              v-for="option in statusOptions"
              :key="option"
              :value="option"
          >
            {{ WATCHLIST_STATUS_LABELS[option] }}
          </option>
        </select>
        <span
            v-if="errors.status"
            class="entry-form__error"
        >
          {{ errors.status }}
        </span>
      </label>
    </div>

    <label class="entry-form__field">
      <span class="entry-form__label">
        Нотатка (необов’язково)
      </span>
      <textarea
          v-model="note"
          class="entry-form__textarea"
          rows="3"
          maxlength="300"
          placeholder="Наприклад: подивитися на вихідних"
      />
      <span
          v-if="errors.note"
          class="entry-form__error"
      >
        {{ errors.note }}
      </span>
    </label>

    <div class="entry-form__actions">
      <AppButton
          type="submit"
          label="Зберегти у список"
          :loading="isSubmitting || watchlistStore.isPending(showId)"
          :disabled="isSubmitting || watchlistStore.isPending(showId)"
      />
      <span
          v-if="successMessage"
          class="entry-form__success"
      >
        {{ successMessage }}
      </span>
    </div>
  </form>
</template>

<style scoped lang="scss">
.entry-form {
  display: grid;
  gap: 16px;
  padding: 20px;
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  background: var(--bg-surface);
}

.entry-form__head {
  display: grid;
  gap: 4px;
}

.entry-form__title {
  margin: 0;
  font-size: 1.2rem;
}

.entry-form__desc {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.entry-form__row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.entry-form__field {
  display: grid;
  gap: 6px;
}

.entry-form__label {
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 600;
}

.entry-form__input,
.entry-form__select,
.entry-form__textarea {
  width: 100%;
  min-height: 42px;
  padding: 8px 12px;
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  color: var(--text-primary);
  background: var(--bg-page);
  font: inherit;
}

.entry-form__textarea {
  resize: vertical;
}

.entry-form__error {
  color: #dc2626;
  font-size: 0.82rem;
}

.entry-form__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.entry-form__success {
  color: #16a34a;
  font-size: 0.9rem;
  font-weight: 600;
}

@media (max-width: 560px) {
  .entry-form__row {
    grid-template-columns: 1fr;
  }
}
</style>