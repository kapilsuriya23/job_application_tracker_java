import React, { useState } from 'react';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { ApplicationStatus, JobApplication, STATUS_COLUMNS } from '../types';
import KanbanColumn from './KanbanColumn';
import ApplicationCard from './ApplicationCard';
import { applicationService } from '../services/applicationService';

interface Props {
  applications: JobApplication[];
  onRefresh: () => Promise<void>;
  onCardClick: (application: JobApplication) => void;
  onDelete: (id: number) => void;
  onToast: (message: string) => void;
}

export default function KanbanBoard({ applications, onRefresh, onCardClick, onDelete, onToast }: Props) {
  const [localApplications, setLocalApplications] = useState<JobApplication[]>(applications);
  const [activeId, setActiveId] = useState<string | null>(null);

  React.useEffect(() => {
    setLocalApplications(applications);
  }, [applications]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const applicationId = Number(active.id);
    const newStatus = over.id as ApplicationStatus;

    const current = localApplications.find((a) => a.id === applicationId);
    if (!current || current.status === newStatus) return;

    const previousStatus = current.status;

    // Optimistic UI update
    setLocalApplications((prev) =>
      prev.map((a) => (a.id === applicationId ? { ...a, status: newStatus } : a))
    );

    try {
      await applicationService.updateStatus(applicationId, newStatus);
    } catch {
      // Revert on failure
      setLocalApplications((prev) =>
        prev.map((a) => (a.id === applicationId ? { ...a, status: previousStatus } : a))
      );
      onToast('Failed to update status. Please try again.');
      return;
    }

    await onRefresh();
  }

  const activeApplication = localApplications.find((a) => a.id.toString() === activeId);

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUS_COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            applications={localApplications.filter((a) => a.status === status)}
            onCardClick={onCardClick}
            onDelete={onDelete}
          />
        ))}
      </div>

      <DragOverlay>
        {activeApplication && (
          <div className="w-72">
            <ApplicationCard application={activeApplication} onClick={() => {}} onDelete={() => {}} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}