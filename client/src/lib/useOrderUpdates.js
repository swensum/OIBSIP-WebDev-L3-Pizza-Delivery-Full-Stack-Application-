import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { connectSocket } from './socket.js'
import { STATUS_LABEL } from './orderStatus.js'

// Listens for status changes of the signed-in customer's orders.
export function useOrderUpdates() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const socket = connectSocket()

    const onUpdate = (order) => {
      // Show the new status immediately, then confirm with the server
      queryClient.setQueryData(['orders'], (old) => old?.map((o) => (o.id === order.id ? order : o)))
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      toast(`Order #${order.id}: ${STATUS_LABEL[order.status] ?? order.status}`, { icon: '🍕' })
    }

    socket.on('order:updated', onUpdate)
    return () => socket.off('order:updated', onUpdate)
  }, [queryClient])
}