export function formatDay(date: Date | number) {
  return new Date(date).toLocaleDateString('ru-RU');
}
