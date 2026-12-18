import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Paperclip, Mic, Search } from 'lucide-react';
import { messages } from '../../../mock-data/mockData';
import { Avatar } from '../../components/ui/Avatar';
import { useToast } from '../../components/ui/Toast';
import { useLanguage } from '../../context/providers';

export function PatientMessages() {
  const [selectedChat, setSelectedChat] = useState(messages[0]);
  const { t } = useLanguage();
  const [newMessage, setNewMessage] = useState('');
  const { showToast } = useToast();

  const handleSend = () => {
    if (newMessage.trim()) {
      showToast('Message sent');
      setNewMessage('');
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900">{t('dash.messages')}</h1>
        <p className="text-sm text-gray-500 mt-1">Communicate with your healthcare providers.</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="glass-card-elevated overflow-hidden flex"
        style={{ height: 'calc(100vh - 200px)', minHeight: 400 }}
      >
        {/* Conversation list */}
        <div className="w-80 border-r border-gray-100 flex flex-col shrink-0 hidden sm:flex">
          <div className="p-3 border-b border-gray-100">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Search conversations..." className="sahaay-input pl-9 py-2 text-sm" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {messages.map(msg => (
              <button
                key={msg.id}
                onClick={() => setSelectedChat(msg)}
                className={`w-full flex items-start gap-3 p-3 text-left hover:bg-sahaay-surface/50 transition-colors ${selectedChat.id === msg.id ? 'bg-sahaay-surface border-r-2 border-sahaay-deep' : ''}`}
              >
                <Avatar initials={msg.contactName.split(' ').map(n => n[0]).join('').slice(0, 2)} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-900 truncate">{msg.contactName}</p>
                    <span className="text-[10px] text-gray-400 shrink-0 ml-2">{msg.time}</span>
                  </div>
                  <p className="text-xs text-gray-500">{msg.contactRole}</p>
                  <p className="text-xs text-gray-400 truncate mt-0.5">{msg.lastMessage}</p>
                </div>
                {msg.unread > 0 && (
                  <span className="w-5 h-5 bg-sahaay-deep text-white text-[10px] font-bold rounded-full flex items-center justify-center shrink-0 mt-1">
                    {msg.unread}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Chat area */}
        <div className="flex-1 flex flex-col">
          {/* Chat header */}
          <div className="flex items-center gap-3 p-4 border-b border-gray-100">
            <Avatar initials={selectedChat.contactName.split(' ').map(n => n[0]).join('').slice(0, 2)} size="sm" />
            <div>
              <p className="text-sm font-bold text-gray-900">{selectedChat.contactName}</p>
              <p className="text-[11px] text-gray-500">{selectedChat.contactRole}</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-sahaay-surface/30">
            {selectedChat.messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === 'patient' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${
                  msg.sender === 'patient'
                    ? 'bg-sahaay-deep text-white rounded-br-md'
                    : 'bg-white text-gray-800 rounded-bl-md shadow-sm border border-gray-100'
                }`}>
                  <p className="text-sm">{msg.text}</p>
                  <p className={`text-[10px] mt-1 ${msg.sender === 'patient' ? 'text-white/60' : 'text-gray-400'}`}>{msg.time}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <button className="w-9 h-9 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-400">
                <Paperclip size={18} />
              </button>
              <input
                type="text"
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="Type a message..."
                className="sahaay-input flex-1"
              />
              <button className="w-9 h-9 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-400">
                <Mic size={18} />
              </button>
              <button onClick={handleSend} className="w-9 h-9 rounded-xl bg-sahaay-deep text-white flex items-center justify-center hover:bg-sahaay-700 transition-colors">
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
      <div className="h-4 lg:hidden" />
    </div>
  );
}
