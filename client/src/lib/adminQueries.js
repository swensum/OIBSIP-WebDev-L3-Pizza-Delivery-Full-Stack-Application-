import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api.js'

export const useAdminIngredients = () =>
  useQuery({
    queryKey: ['admin', 'ingredients'],
    queryFn: async () => (await api.get('/admin/ingredients')).data.ingredients,
    refetchInterval: 20_000, // safety net; live events refresh it sooner
  })

// "stockDelta" adds or removes units safely, "stock" sets an exact number.
export function useUpdateIngredient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, changes }) => (await api.patch(`/admin/ingredients/${id}`, changes)).data.ingredient,
    onSuccess: (ingredient) => {
      queryClient.setQueryData(['admin', 'ingredients'], (old) =>
        old?.map((i) => (i._id === ingredient._id ? ingredient : i)),
      )
      // The customer menu and builder depend on stock and visibility too
      queryClient.invalidateQueries({ queryKey: ['ingredients'] })
      queryClient.invalidateQueries({ queryKey: ['pizzas'] })
    },
  })
}

export function useCreateIngredient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (body) => (await api.post('/admin/ingredients', body)).data.ingredient,
    onSuccess: (ingredient) => {
      queryClient.setQueryData(['admin', 'ingredients'], (old) => (old ? [...old, ingredient] : [ingredient]))
      queryClient.invalidateQueries({ queryKey: ['ingredients'] })
    },
  })
}
export const useAdminOrders = () =>
  useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: async () => (await api.get('/admin/orders')).data.orders,
    refetchInterval: 30_000, // safety net; live events refresh it sooner
  })

// Moves an order to its next status. The server only allows the next step in order.
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ orderNumber, status }) =>
      (await api.patch(`/admin/orders/${orderNumber}/status`, { status })).data.order,
    onSuccess: (order) => {
      queryClient.setQueryData(['admin', 'orders'], (old) => old?.map((o) => (o.id === order.id ? order : o)))
    },
  })
}

export const useAdminPizzas = () =>
  useQuery({
    queryKey: ['admin', 'pizzas'],
    queryFn: async () => (await api.get('/admin/pizzas')).data.pizzas,
    refetchInterval: 30_000,
  })

export function useCreatePizza() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (body) => (await api.post('/admin/pizzas', body)).data.pizza,
    onSuccess: (pizza) => {
      queryClient.setQueryData(['admin', 'pizzas'], (old) => (old ? [...old, pizza] : [pizza]))
      queryClient.invalidateQueries({ queryKey: ['pizzas'] }) // the customer menu
    },
  })
}

export function useUpdatePizza() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, changes }) => (await api.patch(`/admin/pizzas/${id}`, changes)).data.pizza,
    onSuccess: (pizza) => {
      queryClient.setQueryData(['admin', 'pizzas'], (old) => old?.map((p) => (p._id === pizza._id ? pizza : p)))
      queryClient.invalidateQueries({ queryKey: ['pizzas'] })
    },
  })
}