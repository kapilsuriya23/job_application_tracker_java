import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { ApplicationStatus, JobApplication, STATUS_LABELS } from '../types';
import ApplicationCard from './ApplicationCard';

interface Props {
  status: ApplicationStatus;
  applications: JobApplication[];
  onCardClick: (application: JobApplication) => void;
  onDelete: (id: number) => void;
}

export default function KanbanColumn({ status, applications, onCardClick, onDelete }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={`flex-shrink-0 w-72 bg-gray-100 rounded-lg p-3 flex flex-col transition ${
        isOver ? 'ring-2 ring-brand-400' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="text-sm font-semibold text-gray-700">{STATUS_LABELS[status]}</h3>
        <span className="text-xs text-gray-400 bg-white px-2 py-0.5 rounded-full border border-gray-200">
          {applications.length}
        </span>
      </div>
      <div className="flex-1 min-h-[80px] overflow-y-auto">
        {applications.map((app) => (
          <ApplicationCard
            key={app.id}
            application={app}
            onClick={() => onCardClick(app)}
            onDelete={() => onDelete(app.id)}
          />
        ))}
        {applications.length === 0 && (
          <div className="text-xs text-gray-400 text-center py-6 border border-dashed border-gray-300 rounded-md">
            Drop here
          </div>
        )}
      </div>
    </div>
  );
}