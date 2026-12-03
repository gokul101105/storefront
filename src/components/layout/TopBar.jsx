import { useEffect, useState } from 'react'
import { Megaphone } from 'lucide-react'
import { getTopBarMessages } from '../../services/contentService'

const ROTATE_MS = 4500

export default function TopBar() {
  const [messages, setMessages] = useState([])
  const [index, setIndex] = useState(0)

  useEffect(() => {
    let current = true
    getTopBarMessages()
      .then((rows) => {
        if (current) setMessages(rows)
      })
      .catch(() => {
        if (current) setMessages([])
      })
    return () => {
      current = false
    }
  }, [])

  useEffect(() => {
    if (messages.length <= 1) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % messages.length), ROTATE_MS)
    return () => clearInterval(timer)
  }, [messages.length])

  if (messages.length === 0) return null

  const message = messages[index % messages.length]

  return (
    <div className="announce" role="status" aria-live="polite">
      <Megaphone className="announce-icon" size={14} aria-hidden="true" />
      <span key={message._id} className="announce-message">
        {message.text}
      </span>
    </div>
  )
}
