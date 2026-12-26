import React from 'react'
import toast from 'react-hot-toast'

function ChatePage() {
  return (
    <div>
      ChatPage

      <button onClick={()=>toast.error("you clicked")}>Click me </button>
    </div>
  )
}

export default ChatePage
