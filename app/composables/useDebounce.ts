import { ref, watch, onScopeDispose, type Ref } from 'vue'

/**
 * Debounce-композабл: возвращает ref, который обновляется от source
 * не чаще, чем раз в delay мс. Используется для поиска, чтобы не отправлять
 * запрос на каждый введённый символ.
 */
export function useDebounce<T>(source: Ref<T>, delay = 400): Readonly<Ref<T>> {
  const debounced = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(source, (value) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
    }, delay)
  })

  onScopeDispose(() => {
    if (timer) clearTimeout(timer)
  })

  return debounced
}
