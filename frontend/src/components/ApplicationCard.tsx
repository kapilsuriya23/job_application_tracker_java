import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { JobApplication } from '../types';

interface Props {
  application: JobApplication;
  onClick: () => void;
  onDelete: () => void;
}

export default function ApplicationCard({ application, onClick, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: application.id.toString(),
  });

  const style: React.CSSProperties = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 50,
      }
    : {};

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className={`bg-white border border-gray-200 rounded-lg p-3 mb-3 cursor-pointer hover:shadow-sm transition group relative ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute top-2 right-2 text-gray-300 hover:text-red-500 text-xs opacity-0 group-hover:opacity-100 transition"
        title="Delete"
      >
        ✕
      </button>
      <div className="font-medium text-sm text-gray-900 pr-4">{application.company}</div>
      <div className="text-xs text-gray-600 mb-2">{application.jobTitle}</div>
      {application.location && (
        <div className="text-xs text-gray-500">📍 {application.location}</div>
      )}
      <div className="text-xs text-gray-500">
        📅 Applied {new Date(application.applicationDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
      </div>
      {application.deadline && (
        <div className="text-xs text-gray-400 mt-1">
          Deadline: {new Date(application.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        </div>
      )}
    </div>
  );
}