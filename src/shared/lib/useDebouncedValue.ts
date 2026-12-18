import { onScopeDispose, readonly, shallowRef, toValue, watch } from 'vue'
import type { MaybeRefOrGetter, Ref } from 'vue'

export function useDebouncedValue<T>(source: MaybeRefOrGetter<T>, delay = 400) {
  const debounced = shallowRef(toValue(source)) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined

  function cancel(): void {
    clearTimeout(timer)
    timer = undefined
  }

  function flush(): void {
    cancel()
    debounced.value = toValue(source)
  }

  watch(
    () => toValue(source),
    () => {
      cancel()
      timer = setTimeout(flush, delay)
    },
  )

  onScopeDispose(cancel)

  return { value: readonly(debounced), flush, cancel }
}
