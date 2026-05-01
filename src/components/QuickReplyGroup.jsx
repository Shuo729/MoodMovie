import React from 'react';
import { motion } from 'framer-motion';

const QuickReplyGroup = ({ options, onSelect }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-wrap gap-2 mb-4 justify-start"
    >
      {options.map((option, index) => (
        <button
          key={index}
          onClick={() => onSelect(option)}
          className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 text-white rounded-full text-sm transition-colors duration-200"
        >
          {option}
        </button>
      ))}
    </motion.div>
  );
};

export default QuickReplyGroup;
