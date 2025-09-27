
import React from 'react';
import { LoaderIcon } from './icons/Icons';

const Loader: React.FC = () => {
  return (
    <div className="flex items-center justify-center p-4">
      <LoaderIcon className="w-8 h-8 text-indigo-400 animate-spin" />
    </div>
  );
};

export default Loader;
