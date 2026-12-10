import { useI18n } from 'vue-i18n'

export function useOrderStatus() {
  const { t } = useI18n()

  const statusLabel = (status: number): string =>
    [
      t('order.pending'),
      t('order.processing'),
      t('order.cancelled'),
      t('order.completed'),
      t('order.discounted')
    ][status] || String(status)

  const statusTone = (status: number): 'warning' | 'info' | 'neutral' | 'success' | 'accent' =>
    (['warning', 'info', 'neutral', 'success', 'accent'] as const)[status] || 'neutral'

  const typeLabel = (type: number): string =>
    [
      '',
      t('order.typeNew'),
      t('order.typeRenew'),
      t('order.typeUpgrade'),
      t('order.typeReset')
    ][type] || String(type)

  return { statusLabel, statusTone, typeLabel }
}