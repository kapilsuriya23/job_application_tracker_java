package com.jobtracker.service;

import com.jobtracker.dto.ApplicationResponse;
import com.jobtracker.dto.DashboardResponse;
import com.jobtracker.dto.DashboardStatistics;
import com.jobtracker.dto.UserDto;
import com.jobtracker.entity.JobApplication;
import com.jobtracker.entity.User;
import com.jobtracker.entity.enums.ApplicationStatus;
import com.jobtracker.exception.ResourceNotFoundException;
import com.jobtracker.repository.JobApplicationRepository;
import com.jobtracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final JobApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    public DashboardResponse getDashboard(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<JobApplication> applications = applicationRepository.findByUserIdOrderByCreatedAtDesc(userId);

        Map<ApplicationStatus, Long> counts = new EnumMap<>(ApplicationStatus.class);
        for (ApplicationStatus status : ApplicationStatus.values()) {
            counts.put(status, 0L);
        }
        for (JobApplicationRepository.StatusCount sc : applicationRepository.countGroupedByStatus(userId)) {
            counts.put(sc.getStatus(), sc.getCount());
        }

        DashboardStatistics statistics = DashboardStatistics.builder()
                .total(applications.size())
                .saved(counts.get(ApplicationStatus.SAVED))
                .applied(counts.get(ApplicationStatus.APPLIED))
                .assessment(counts.get(ApplicationStatus.ASSESSMENT))
                .interview(counts.get(ApplicationStatus.INTERVIEW))
                .offer(counts.get(ApplicationStatus.OFFER))
                .rejected(counts.get(ApplicationStatus.REJECTED))
                .withdrawn(counts.get(ApplicationStatus.WITHDRAWN))
                .build();

        List<ApplicationResponse> applicationResponses = applications.stream()
                .map(a -> ApplicationResponse.builder()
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
                        .build())
                .toList();

        UserDto userDto = UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .build();

        return DashboardResponse.builder()
                .user(userDto)
                .statistics(statistics)
                .applications(applicationResponses)
                .build();
    }
}