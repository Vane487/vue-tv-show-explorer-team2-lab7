export async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`Помилка запиту: ${response.status}`)
  }

  return response.json() as Promise<T>
}
