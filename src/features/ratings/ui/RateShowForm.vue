<script setup lang="ts">
import { ref } from 'vue'
import { useField, useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { useWatchlistStore } from '../../../entities/watchlist'
import { AppButton } from '../../../shared/ui/AppButton'
import { ratingFormSchema, type RatingFormValues } from '../model/schemas'

const watchlistStore = useWatchlistStore()
const successMessage = ref('')

const { handleSubmit, errors, resetForm, isSubmitting } = useForm<RatingFormValues>({
  validationSchema: toTypedSchema(ratingFormSchema),
  initialValues: {
    showId: 169,
    userRating: 8,
    note: '',
  },
})

const { value: showId } = useField<number>('showId')
const { value: userRating } = useField<number>('userRating')
const { value: note } = useField<string>('note')

const onSubmit = handleSubmit(async (values) => {
  successMessage.value = ''
  await watchlistStore.rateShow({
    showId: values.showId,
    userRating: values.userRating,
    note: values.note,
  })
  successMessage.value = `Оцінку ${values.userRating}/10 для серіалу #${values.showId} збережено.`
  resetForm({
    values: {
      showId: values.showId,
      userRating: values.userRating,
      note: '',
    },
  })
})
</script>

<template>
  <form
      class="rating-form"
      novalidate
      @submit="onSubmit"
  >
    <div class="rating-form__head">
      <h2 class="rating-form__title">
        Оцінити серіал
      </h2>
      <p class="rating-form__desc">
        Додає або оновлює вашу оцінку та короткий відгук у localStorage.
      </p>
    </div>

    <div class="rating-form__row">
      <label class="rating-form__field">
        <span class="rating-form__label">
          ID серіалу (TVmaze)
        </span>
        <input
            v-model="showId"
            class="rating-form__input"
            type="number"
            min="1"
            placeholder="Наприклад, 169"
        >
        <span
            v-if="errors.showId"
            class="rating-form__error"
        >
          {{ errors.showId }}
        </span>
      </label>

      <label class="rating-form__field">
        <span class="rating-form__label">
          Оцінка (1–10)
        </span>
        <input
            v-model="userRating"
            class="rating-form__input"
            type="number"
            min="1"
            max="10"
            placeholder="8"
        >
        <span
            v-if="errors.userRating"
            class="rating-form__error"
        >
          {{ errors.userRating }}
        </span>
      </label>
    </div>

    <label class="rating-form__field">
      <span class="rating-form__label">
        Короткий відгук або нотатка (необов’язково)
      </span>
      <textarea
          v-model="note"
          class="rating-form__textarea"
          rows="3"
          maxlength="300"
          placeholder="Що сподобалося або не сподобалося?"
      />
      <span
          v-if="errors.note"
          class="rating-form__error"
      >
        {{ errors.note }}
      </span>
    </label>

    <div class="rating-form__actions">
      <AppButton
          type="submit"
          label="Зберегти оцінку"
          :loading="isSubmitting || watchlistStore.isPending(showId)"
          :disabled="isSubmitting || watchlistStore.isPending(showId)"
      />
      <span
          v-if="successMessage"
          class="rating-form__success"
      >
        {{ successMessage }}
      </span>
    </div>
  </form>
</template>

<style scoped lang="scss">
.rating-form {
  display: grid;
  gap: 16px;
  padding: 20px;
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  background: var(--bg-surface);
}

.rating-form__head {
  display: grid;
  gap: 4px;
}

.rating-form__title {
  margin: 0;
  font-size: 1.2rem;
}

.rating-form__desc {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.rating-form__row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.rating-form__field {
  display: grid;
  gap: 6px;
}

.rating-form__label {
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 600;
}

.rating-form__input,
.rating-form__textarea {
  width: 100%;
  min-height: 42px;
  padding: 8px 12px;
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  color: var(--text-primary);
  background: var(--bg-page);
  font: inherit;
}

.rating-form__textarea {
  resize: vertical;
}

.rating-form__error {
  color: #dc2626;
  font-size: 0.82rem;
}

.rating-form__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.rating-form__success {
  color: #16a34a;
  font-size: 0.9rem;
  font-weight: 600;
}

@media (max-width: 560px) {
  .rating-form__row {
    grid-template-columns: 1fr;
  }
}
</style>