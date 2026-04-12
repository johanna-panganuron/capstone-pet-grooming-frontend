<template>
    <div class="chatbot-container">
        <!-- Chat Toggle Button -->
        <button v-if="!isChatOpen" @click="toggleChat" class="chat-toggle-btn" aria-label="Open chat">
            <img src="/chatbot-logo.png" alt="Chatbot" class="chatbot-icon" />
        </button>

        <!-- Chat Window -->
        <div v-if="isChatOpen" class="chat-window">
            <!-- Header -->
            <div class="chat-header">
                <div class="header-content">
                    <img src="/chatbot-logo.png" alt="Chatbot" class="header-icon" />
                    <div>
                        <h3>Mimi's Chatbot 🐾</h3>
                        <p class="status"><span class="online-dot"></span>Online</p>
                    </div>
                </div>
                <button @click="toggleChat" class="close-btn" aria-label="Close chat">×</button>
            </div>

            <!-- Messages -->
            <div class="chat-messages" ref="messagesContainer">
                <!-- Welcome Message -->
                <div class="message bot-message">
                    <img src="/chatbot-logo.png" alt="Bot" class="message-avatar" />
                    <div class="message-wrapper">
                        <span class="message-name">Mimi's Assistant</span>
                        <div class="message-content">
                            <p>Hi there! 👋 I'm <strong style="color: var(--primary);">Mimi's Chatbot</strong> — your
                                virtual grooming assistant. How can I help you today? 🐶✨</p>
                        </div>
                    </div>
                </div>
                
                <!-- Quick Actions (Suggested Questions) -->
                <div v-if="showQuickActions" class="quick-actions">
                    <p class="quick-actions-title">Quick questions:</p>
                    <button v-for="(question, index) in suggestedQuestions" :key="index"
                            @click="sendQuickMessage(question)" class="quick-action-btn">
                        {{ question }}
                    </button>
                    
                    <!-- FAQs Section -->
                    <!-- <div v-if="faqs.length > 0" class="faqs-section">
                        <p class="quick-actions-title">Frequently Asked Questions:</p>
                        <button v-for="(faq, index) in faqs" :key="'faq-' + index"
                                @click="sendQuickMessage(faq.question)" class="quick-action-btn faq-btn">
                            {{ faq.question }}
                        </button>
                    </div> -->
                </div>

                <!-- Conversation Messages -->
                <div v-for="(msg, index) in chatMessages" :key="index"
                    :class="['message', msg.role === 'user' ? 'user-message' : 'bot-message']">
                    <img v-if="msg.role === 'bot'" src="/chatbot-logo.png" alt="Bot" class="message-avatar" />
                    <div class="message-wrapper">
                        <span class="message-name" v-if="msg.role === 'bot'">Mimi's Assistant</span>
                        <div class="message-content">
                            <p>{{ msg.content }}</p>
                            <span class="timestamp">{{ formatTime(msg.timestamp) }}</span>
                        </div>
                    </div>
                </div>

                <!-- Typing Indicator -->
                <div v-if="isTyping" class="message bot-message">
                    <img src="/chatbot-logo.png" alt="Bot" class="message-avatar" />
                    <div class="message-wrapper">
                        <span class="message-name">Mimi's Assistant</span>
                        <div class="message-content typing-indicator">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Input -->
            <div class="chat-input">
                <input v-model="userInput" @keypress.enter="sendMessage" :disabled="isTyping" type="text"
                    placeholder="Type your message..." />
                <button @click="sendMessage" :disabled="isTyping || !userInput.trim()" class="send-btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="2">
                        <line x1="22" y1="2" x2="11" y2="13"></line>
                        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import axios from 'axios';

export default {
    name: 'Chatbot',
    data() {
        return {
            isChatOpen: false,
            userInput: '',
            chatMessages: [],
            isTyping: false,
            showQuickActions: true,
            faqs: [],
            suggestedQuestions: [
                'What are your grooming services?',
                'How much does grooming cost?',
                'How do I book an appointment?',
                'What are your business hours?'
            ]
        };
    },
    async mounted() {
        await this.fetchFAQs();
    },
    methods: {
        async fetchFAQs() {
    try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/faqs/public`);
        if (response.data.success) {
            this.faqs = response.data.data.slice(0, 5);
        }
    } catch (error) {
        console.error('Error fetching FAQs:', error);
    }
},
        async toggleChat() {
            this.isChatOpen = !this.isChatOpen;
            if (this.isChatOpen) {
                this.$nextTick(() => this.scrollToBottom());
            }
        },
        sendQuickMessage(question) {
            this.userInput = question;
            this.sendMessage();
        },
        async sendMessage() {
            const message = this.userInput.trim();
            if (!message || this.isTyping) return;

            this.showQuickActions = false;
            
            this.chatMessages.push({
                role: 'user',
                content: message,
                timestamp: new Date()
            });

            this.userInput = '';
            this.isTyping = true;
            this.scrollToBottom();

            try {
                const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/chatbot/message`,
                    {
                        message,
                        conversationHistory: this.chatMessages
                    }
                );

                this.chatMessages.push({
                    role: 'bot',
                    content: response.data.message,
                    timestamp: new Date()
                });

            } catch (error) {
                console.error('Chat error:', error);
                this.chatMessages.push({
                    role: 'bot',
                    content: 'Sorry, I encountered an error. Please try again.',
                    timestamp: new Date()
                });
            } finally {
                this.isTyping = false;
                this.scrollToBottom();
            }
        },
        scrollToBottom() {
            this.$nextTick(() => {
                if (this.$refs.messagesContainer) {
                    this.$refs.messagesContainer.scrollTop = this.$refs.messagesContainer.scrollHeight;
                }
            });
        },
        formatTime(date) {
            return new Date(date).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    }
};
</script>

<style scoped>
.chatbot-container {
    position: fixed;
    bottom: 100px;
    right: 30px;
    /* z-index: 999; */
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}

.chat-toggle-btn {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: #d9c3dd;
    color: white;
    border: none;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s;
    font-size: 28px;
}

.chat-toggle-btn:hover {
    transform: scale(1.1);
}

.chatbot-icon,
.header-icon {
    width: 40px;
    height: 40px;
    object-fit: cover;
}

.chat-window {
    width: 380px;
    height: 550px;
    background: white;
    border-radius: 16px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.chat-header {
    background: #d9c3dd;
    color: var(--primary);
    padding: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.header-content {
    display: flex;
    align-items: center;
    gap: 12px;
}

.chat-header h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
}

.status {
    margin: 0;
    font-size: 12px;
    opacity: 0.9;
    display: flex;
    align-items: center;
    gap: 6px;
}

.online-dot {
    width: 8px;
    height: 8px;
    background-color: #4ade80;
    border-radius: 50%;
    display: inline-block;
    animation: pulse-dot 2s infinite;
}

@keyframes pulse-dot {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
}

.close-btn {
    background: none;
    border: none;
    color: var(--primary);
    font-size: 28px;
    cursor: pointer;
    line-height: 1;
    padding: 0;
    width: 30px;
    height: 30px;
}

.close-btn:hover {
    color: white;
}

/* Quick Actions */
.quick-actions {
    padding: 8px 12px;
    margin-bottom: 12px;
}

.quick-actions-title {
    font-size: 12px;
    color: #666;
    margin-bottom: 8px;
}

.quick-action-btn {
    display: block;
    width: 100%;
    background: white;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 8px 12px;
    margin-bottom: 6px;
    font-size: 13px;
    color: #333;
    cursor: pointer;
    text-align: left;
    transition: all 0.2s;
}

.quick-action-btn:hover {
    background: #f5f5f5;
    border-color: var(--primary);
    color: var(--primary);
}

.chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
    position: relative;
    background: 
        linear-gradient(rgba(245, 245, 245, 0.8), rgba(245, 245, 245, 0.9)),
        url('/background-chatbot.webp') center/auto;
    background-repeat: repeat;
    background-attachment: local;
}

.chat-messages>* {
    position: relative;
    z-index: 1;
}

.message {
    margin-bottom: 16px;
    display: flex;
    gap: 10px;
    align-items: flex-start;
}

.user-message {
    justify-content: flex-end;
}

.bot-message {
    justify-content: flex-start;
}

.message-avatar {
    width: 32px;
    height: 32px;
    object-fit: cover;
    flex-shrink: 0;
}

.message-wrapper {
    display: flex;
    flex-direction: column;
    max-width: 70%;
}

.user-message .message-wrapper {
    align-items: flex-end;
}

.bot-message .message-wrapper {
    align-items: flex-start;
}

.message-name {
    font-size: 11px;
    font-weight: 600;
    color: #666;
    margin-bottom: 4px;
    padding: 0 4px;
}

.message-content {
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 14px;
    line-height: 1.5;
    width: fit-content;
}

.user-message .message-content {
    background: #d9c3dd;
    color: var(--primary);
    border-bottom-right-radius: 4px;
}

.bot-message .message-content {
    background: white;
    color: #333;
    border-bottom-left-radius: 4px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.message-content p {
    margin: 0;
}

.timestamp {
    display: block;
    font-size: 10px;
    opacity: 0.7;
    margin-top: 4px;
}

.typing-indicator {
    display: flex;
    gap: 4px;
    padding: 14px;
}

.typing-indicator span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #999;
    animation: typing 1.4s infinite;
}

.typing-indicator span:nth-child(2) {
    animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
    animation-delay: 0.4s;
}

@keyframes typing {
    0%, 60%, 100% { transform: translateY(0); }
    30% { transform: translateY(-10px); }
}

.chat-input {
    display: flex;
    padding: 12px;
    background: white;
    border-top: 1px solid #e0e0e0;
    gap: 8px;
}

.chat-input input {
    flex: 1;
    padding: 10px 14px;
    border: 1px solid #ddd;
    border-radius: 20px;
    font-size: 14px;
    outline: none;
}

.chat-input input:focus {
    border-color: var(--primary);
}

.send-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--primary);
    color: white;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s;
}

.send-btn:hover:not(:disabled) {
    transform: scale(1.1);
}

.send-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}
.faqs-section {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #e0e0e0;
}

.faq-btn {
    background: #f8f4f9;
    border-color: #d9c3dd;
}

.faq-btn:hover {
    background: #f0e6f2;
    border-color: var(--primary);
}

@media (max-width: 768px) {
    .chatbot-container {
        bottom: 80px;
        right: 20px;
    }

    .chat-window {
        width: calc(100vw - 40px);
        height: calc(100vh - 180px);
    }

    .chat-toggle-btn {
        width: 50px;
        height: 50px;
        font-size: 24px;
    }
}

@media (max-width: 480px) {
    .chatbot-container {
        bottom: 70px;
        right: 15px;
    }

    .chat-toggle-btn {
        width: 45px;
        height: 45px;
    }

    .chatbot-icon {
        width: 30px;
        height: 30px;
    }
}
</style>