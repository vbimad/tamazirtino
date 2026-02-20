// ============================================================================
// Tamazirtino — AI Chatbot Floating Widget
// Reads color, position, welcome messages, and agent name from site settings
// ============================================================================

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

interface ChatMessage {
  id: number;
  role: 'user' | 'bot';
  text: string;
}

/** Darken a hex color by a percentage (0–1) for hover states */
function darkenHex(hex: string, amount: number): string {
  const c = hex.replace('#', '');
  const num = parseInt(c, 16);
  const r = Math.max(0, (num >> 16) - Math.round(255 * amount));
  const g = Math.max(0, ((num >> 8) & 0x00ff) - Math.round(255 * amount));
  const b = Math.max(0, (num & 0x0000ff) - Math.round(255 * amount));
  return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`;
}

export default function ChatBotWidget() {
  const { settings, t, dir, language } = useSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isRTL = dir === 'rtl';

  // Hide if chatbot is not enabled
  if (settings.chatbot_enabled !== 'true' && settings.chatbot_enabled !== true) {
    return null;
  }

  // --- Read settings with fallbacks ---
  const chatColor = String(settings.chatbot_color || '#3B82F6');
  const chatColorDark = darkenHex(chatColor, 0.12);
  const chatPosition = String(settings.chatbot_position || 'left');
  const agentName = String(settings.chatbot_agent_name || t('AI Assistant', 'المساعد الذكي', 'Assistant IA'));

  const welcomeMessage = String(
    language === 'ar'
      ? settings.chatbot_welcome_ar || 'مرحبا! كيف يمكنني مساعدتك في التخطيط لرحلتك؟'
      : settings.chatbot_welcome_en || 'Hello! How can I help you plan your trip?',
  );

  const autoReply = t(
    'This feature will be available soon!',
    'هذه الميزة ستكون متاحة قريبا!',
    'Cette fonctionnalité sera bientôt disponible !',
  );

  // --- Position logic: setting overrides, RTL flips ---
  // If position is 'left' in LTR → left. In RTL → right (physical).
  // If position is 'right' in LTR → right. In RTL → left (physical).
  const physicalSide =
    chatPosition === 'left'
      ? isRTL ? 'right' : 'left'
      : isRTL ? 'left' : 'right';

  const positionClass = physicalSide === 'right' ? 'right-6' : 'left-6';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpen = () => {
    setIsOpen(true);
    if (messages.length === 0) {
      setMessages([{ id: 1, role: 'bot', text: welcomeMessage }]);
    }
  };

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = { id: Date.now(), role: 'user', text: trimmed };
    const botMsg: ChatMessage = { id: Date.now() + 1, role: 'bot', text: autoReply };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
    setTimeout(scrollToBottom, 100);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating trigger button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 1.3 }}
        onClick={handleOpen}
        aria-label={t('Open AI Assistant', 'افتح المساعد الذكي', 'Ouvrir l\'assistant IA')}
        className={`fixed bottom-6 z-40 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition-shadow hover:shadow-xl ${positionClass} ${isOpen ? 'hidden' : ''}`}
        style={{ backgroundColor: chatColor }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = chatColorDark; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = chatColor; }}
      >
        <MessageCircle className="h-6 w-6" />
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className={`fixed bottom-6 z-40 flex flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-200 ${positionClass}`}
            style={{ width: 380, maxWidth: 'calc(100vw - 32px)', height: 500, maxHeight: 'calc(100dvh - 100px)' }}
            dir={dir}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-3 text-white"
              style={{ background: `linear-gradient(135deg, ${chatColor}, ${chatColorDark})` }}
            >
              <div className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                <span className="font-semibold text-sm">{agentName}</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/20"
                aria-label={t('Close', 'إغلاق', 'Fermer')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* "Coming soon" notice */}
            <div className="bg-amber-50 border-b border-amber-100 px-4 py-2 text-center">
              <span className="text-xs font-medium text-amber-700">
                {t('AI features coming soon', 'ميزات الذكاء الاصطناعي قريباً', 'Fonctionnalités IA bientôt disponibles')}
              </span>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'text-white rounded-br-sm'
                        : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                    } ${
                      isRTL && msg.role === 'user' ? '!rounded-br-2xl !rounded-bl-sm' : ''
                    } ${
                      isRTL && msg.role === 'bot' ? '!rounded-bl-2xl !rounded-br-sm' : ''
                    }`}
                    style={
                      msg.role === 'user'
                        ? { background: `linear-gradient(135deg, ${chatColor}, ${chatColorDark})` }
                        : undefined
                    }
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <div className="border-t border-gray-200 bg-gray-50 p-3">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t('Type a message...', 'اكتب رسالة...', 'Tapez un message...')}
                  aria-label={t('Type a message', 'اكتب رسالة', 'Tapez un message')}
                  className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:ring-2"
                  style={{ '--tw-ring-color': `${chatColor}33` } as React.CSSProperties}
                  dir="auto"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition-opacity disabled:opacity-40"
                  style={{ backgroundColor: chatColor }}
                  aria-label={t('Send', 'إرسال', 'Envoyer')}
                >
                  <Send className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
