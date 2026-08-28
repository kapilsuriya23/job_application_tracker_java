package com.jobtracker.service;

import com.jobtracker.dto.ApplicationCreateRequest;
import com.jobtracker.dto.ApplicationResponse;
import com.jobtracker.dto.ApplicationUpdateRequest;
import com.jobtracker.dto.StatusUpdateRequest;
import com.jobtracker.entity.JobApplication;
import com.jobtracker.entity.User;
import com.jobtracker.entity.enums.ApplicationStatus;
import com.jobtracker.exception.ResourceNotFoundException;
import com.jobtracker.repository.JobApplicationRepository;
import com.jobtracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    @Transactional
    public ApplicationResponse create(Long userId, ApplicationCreateRequest request) {
        User user = userRepository.getReferenceById(userId);

        JobApplication application = JobApplication.builder()
                .user(user)
                .company(request.getCompany())
                .jobTitle(request.getJobTitle())
                .location(request.getLocation())
                .workMode(request.getWorkMode())
                .jobType(request.getJobType())
                .salary(request.getSalary())
                .jobUrl(request.getJobUrl())
                .applicationDate(request.getApplicationDate())
                .deadline(request.getDeadline())
                .status(request.getStatus() != null ? request.getStatus() : ApplicationStatus.SAVED)
                .notes(request.getNotes())
                .build();

        JobApplication saved = applicationRepository.save(application);
        return toResponse(saved);
    }

    public List<ApplicationResponse> getAll(Long userId) {
        return applicationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ApplicationResponse getOne(Long userId, Long applicationId) {
        JobApplication application = getOwnedOrThrow(userId, applicationId);
        return toResponse(application);
    }

    @Transactional
    public ApplicationResponse update(Long userId, Long applicationId, ApplicationUpdateRequest request) {
        JobApplication application = getOwnedOrThrow(userId, applicationId);

        application.setCompany(request.getCompany());
        application.setJobTitle(request.getJobTitle());
        application.setLocation(request.getLocation());
        application.setWorkMode(request.getWorkMode());
        application.setJobType(request.getJobType());
        application.setSalary(request.getSalary());
        application.setJobUrl(request.getJobUrl());
        application.setApplicationDate(request.getApplicationDate());
        application.setDeadline(request.getDeadline());
        if (request.getStatus() != null) {
            application.setStatus(request.getStatus());
        }
        application.setNotes(request.getNotes());

        return toResponse(application);
    }

    @Transactional
    public ApplicationResponse updateStatus(Long userId, Long applicationId, StatusUpdateRequest request) {
        JobApplication application = getOwnedOrThrow(userId, applicationId);
        application.setStatus(request.getStatus());
        return toResponse(application);
    }

    @Transactional
    public void delete(Long userId, Long applicationId) {
        JobApplication application = getOwnedOrThrow(userId, applicationId);
        applicationRepository.delete(application);
    }

    private JobApplication getOwnedOrThrow(Long userId, Long applicationId) {
        return applicationRepository.findByIdAndUserId(applicationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
    }

    private ApplicationResponse toResponse(JobApplication a) {
        return ApplicationResponse.builder()
                .id(a.getId())
                .company(a.getCompany())
                .jobTitle(a.getJobTitle())
                .location(a.getLocation())
                .workMode(a.getWorkMode())
                .jobType(a.getJobType())
                .salary(a.getSalary())
                .jobUrl(a.getJobUrl())
                .applicationDate(a.getApplicationDate())
                .deadline(a.getDeadline())
                .status(a.getStatus())
                .notes(a.getNotes())
                .createdAt(a.getCreatedAt())
                .updatedAt(a.getUpdatedAt())
                .build();
    }
}