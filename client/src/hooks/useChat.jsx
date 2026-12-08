import { useState, useCallback, useEffect } from 'react'
import { dummyInitialChatMessages } from '../assets/assets'

export const useChat = (roomIdOrOptions, maybeUser) => {

  const isOptions = roomIdOrOptions !== null && typeof roomIdOrOptions === 'object'
  const _roomId = isOptions ? (roomIdOrOptions._roomId ?? roomIdOrOptions.roomId) : roomIdOrOptions
  const user = isOptions ? roomIdOrOptions.user : maybeUser

  const [messages, setMessages] = useState(dummyInitialChatMessages)
  const [unreadCount, setUnreadCount] = useState(0)
  const [isChatOpen, setIsChatOpen] = useState(false)

  const sendMessage = useCallback(
    (text) => {
      if (!text || !text.trim()) return

      const message = {
        id: Date.now().toString(),
        senderId: user?.id,
        senderName: user?.name || user?.fullName || 'You',
        text: text.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }

      setMessages((prev) => [...prev, message])
    },
    [user]
  )

  const toggleChat = useCallback(() => {
    setIsChatOpen((prev) => !prev)
  }, [])

  // Opening the chat clears the unread badge
  useEffect(() => {
    if (isChatOpen) setUnreadCount(0)
  }, [isChatOpen])

  return {
    messages,
    sendMessage,
    unreadCount,
    isChatOpen,
    toggleChat
  }

}

export default useChat