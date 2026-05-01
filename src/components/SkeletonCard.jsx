import React from 'react';
import { motion } from 'framer-motion';

const SkeletonCard = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex w-full mb-4 justify-start"
    >
      <div className="flex flex-col md:flex-row bg-white/10 backdrop-blur-md backdrop-saturate-150 border border-white/30 shadow-lg rounded-2xl overflow-hidden max-w-[90%] md:max-w-[70%] w-full animate-pulse">
        <div className="w-full md:w-1/3 h-64 md:h-auto bg-gray-500/30"></div>
        <div className="p-4 flex flex-col justify-between w-full md:w-2/3 space-y-4">
          <div>
            <div className="h-6 bg-gray-500/30 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-500/30 rounded w-1/2 mb-4"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-500/30 rounded w-full"></div>
              <div className="h-4 bg-gray-500/30 rounded w-full"></div>
              <div className="h-4 bg-gray-500/30 rounded w-5/6"></div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 mt-auto">
            <div className="h-10 bg-gray-500/30 rounded-lg flex-1"></div>
            <div className="h-10 bg-gray-500/30 rounded-lg flex-1"></div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SkeletonCard;
