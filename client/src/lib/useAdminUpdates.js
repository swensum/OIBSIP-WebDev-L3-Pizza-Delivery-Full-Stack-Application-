import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { connectSocket } from './socket.js'

// Live events for the admin screens.
export function useAdminUpdates() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const socket = connectSocket()

    const onNew = (order) => {
      toast(`New order #${order.id} · ₹${order.total}`, { icon: '🔔', duration: 6000 })
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'ingredients'] }) // an order uses up stock
    }
    const onUpdated = () => queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] })

    socket.on('order:new', onNew)
    socket.on('order:updated', onUpdated)
    return () => {
      socket.off('order:new', onNew)
      socket.off('order:updated', onUpdated)
    }
  }, [queryClient])
}