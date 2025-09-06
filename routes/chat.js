const express = require('express')
const auth = require('../middleware/auth')
const User = require('../models/User')

const router = express.Router()

function generateMessageId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 5)
}

function mapMessagesWithId(messages) {
  return messages.map(m => ({
    id: m._id ? m._id.toString() : m.id,
    sender: m.sender,
    content: m.content,
    timestamp: m.timestamp
  }))
}

// Simulated AI response - replace with your AI API call
async function generateAIResponse(input) {
  return new Promise(resolve =>
    setTimeout(() => resolve(`AI reply to: "${input}"`), 1000)
  )
}

router.get('/history', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id, 'chatConversations')
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    const conversationsWithIds = user.chatConversations.map(conv => ({
      ...conv.toObject(),
      messages: mapMessagesWithId(conv.messages)
    }))

    res.json({ success: true, conversations: conversationsWithIds })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Failed to fetch conversations.' })
  }
})

router.post('/conversation', auth, async (req, res) => {
  const title = req.body.title || 'Untitled Conversation'
  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    const newConv = {
      id: Date.now().toString(),
      title,
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }

    user.chatConversations.push(newConv)
    await user.save()

    res.json({ success: true, conversation: newConv })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Failed to create conversation.' })
  }
})
router.post('/message', auth, async (req, res) => {
  const { conversationId, message } = req.body

  if (!conversationId || !message?.content) {
    return res.status(400).json({ success: false, message: 'Invalid message data.' })
  }

  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    const conversation = user.chatConversations.find(c => c.id === conversationId)
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' })
    }

    // Add user message
    const userMsg = {
      id: generateMessageId(),
      sender: 'user',
      content: message.content,
      timestamp: new Date()
    }
    conversation.messages.push(userMsg)

    // Generate AI reply
    const aiMsg = {
      id: generateMessageId(),
      sender: 'ai',
      content: await generateAIResponse(message.content),
      timestamp: new Date()
    }
    conversation.messages.push(aiMsg)

    conversation.updatedAt = new Date()
    await user.save()

    // 🔑 Always send back **all messages** freshly
    res.json({
      success: true,
      conversation: {
        id: conversation.id,
        title: conversation.title,
        updatedAt: conversation.updatedAt,
        messages: conversation.messages.map(m => ({
          id: m.id,
          sender: m.sender,
          content: m.content,
          timestamp: m.timestamp
        }))
      }
    })
  } catch (err) {
    console.error('Message error:', err)
    res.status(500).json({ success: false, message: 'Failed to add message.' })
  }
})


module.exports = router