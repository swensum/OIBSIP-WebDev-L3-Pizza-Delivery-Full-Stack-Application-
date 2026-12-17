import { useQuery } from '@tanstack/react-query'
import { api } from './api.js'

export const usePizzas = () =>
  useQuery({
    queryKey: ['pizzas'],
    queryFn: async () => (await api.get('/pizzas')).data.pizzas,
    staleTime: 30_000,
  })

export const useIngredients = () =>
  useQuery({
    queryKey: ['ingredients'],
    queryFn: async () => (await api.get('/ingredients')).data,
    staleTime: 30_000,
  })
  export const useMyOrders = () =>
  useQuery({
    queryKey: ['orders'],
    queryFn: async () => (await api.get('/orders/mine')).data.orders,
    refetchInterval: 30_000,
  })