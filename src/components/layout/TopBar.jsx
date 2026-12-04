import { useEffect, useState } from 'react'
import { Megaphone } from 'lucide-react'
import { getTopBarMessages } from '../../services/contentService'

export default function TopBar() {
  const [messages, setMessages] = useState([])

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

  if (messages.length === 0) return null

  const line = messages.map((m) => m.text).join('   •   ')

  return (
    <div className="announce" role="status" aria-label={messages.map((m) => m.text).join('. ')}>
      <Megaphone className="announce-icon" size={14} aria-hidden="true" />
      <div className="announce-marquee">
        <div className="announce-track" aria-hidden="true">
          <span className="announce-loop">{line}</span>
          <span className="announce-loop">{line}</span>
        </div>
      </div>
    </div>
  )
}
