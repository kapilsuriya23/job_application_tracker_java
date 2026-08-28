import api from './api';
import {
  ApplicationFormData,
  ApplicationStatus,
  DashboardResponse,
  JobApplication,
} from '../types';

function toRequestBody(data: ApplicationFormData) {
  return {
    company: data.company,
    jobTitle: data.jobTitle,
    location: data.location || undefined,
    workMode: data.workMode || undefined,
    jobType: data.jobType || undefined,
    salary: data.salary ? Number(data.salary) : undefined,
    jobUrl: data.jobUrl || undefined,
    applicationDate: data.applicationDate,
    deadline: data.deadline || undefined,
    status: data.status || undefined,
    notes: data.notes || undefined,
  };
}

export const applicationService = {
  async getAll(): Promise<JobApplication[]> {
    const response = await api.get<JobApplication[]>('/applications');
    return response.data;
  },

  async getOne(id: number): Promise<JobApplication> {
    const response = await api.get<JobApplication>(`/applications/${id}`);
    return response.data;
  },

  async create(data: ApplicationFormData): Promise<JobApplication> {
    const response = await api.post<JobApplication>('/applications', toRequestBody(data));
    return response.data;
  },

  async update(id: number, data: ApplicationFormData): Promise<JobApplication> {
    const response = await api.put<JobApplication>(`/applications/${id}`, toRequestBody(data));
    return response.data;
  },

  async updateStatus(id: number, status: ApplicationStatus): Promise<JobApplication> {
    const response = await api.patch<JobApplication>(`/applications/${id}/status`, { status });
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/applications/${id}`);
  },

  async getDashboard(): Promise<DashboardResponse> {
    const response = await api.get<DashboardResponse>('/dashboard');
    return response.data;
  },
};