import React from 'react'

export default function ChatHistory({items=[]}){
  return (
    <div className="chat-history">
      {items.length===0 && <div className="empty">No messages yet</div>}
      {items.map((it,idx)=> (
        <div className="chat-item" key={idx}>
          <div className="meta">{new Date(it.time).toLocaleString()}</div>
          <div className="bubble {it.type}">{it.type==='sign->text' ? 'Sign: ' : 'Text: '}{it.text}</div>
        </div>
      ))}
    </div>
  )
}
