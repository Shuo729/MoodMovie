import React from 'react';
import { motion } from 'framer-motion';

const MessageBubble = ({ message }) => {
  const isBot = message.sender === 'bot';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full mb-4 ${isBot ? 'justify-start' : 'justify-end'}`}
    >
      <div
        className={`max-w-[70%] p-4 rounded-2xl shadow-lg ${
          isBot
            ? 'bg-white/10 backdrop-blur-md backdrop-saturate-150 border border-white/30 text-white rounded-tl-none'
            : 'bg-white/20 backdrop-blur-md backdrop-saturate-150 border border-white/40 text-white rounded-tr-none'
        }`}
      >
        <p className="text-sm md:text-base leading-relaxed">{message.content}</p>
      </div>
    </motion.div>
  );
};

export default MessageBubble;
