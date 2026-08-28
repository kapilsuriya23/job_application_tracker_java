package com.jobtracker.dto;

import com.jobtracker.entity.enums.ApplicationStatus;
import com.jobtracker.entity.enums.JobType;
import com.jobtracker.entity.enums.WorkMode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ApplicationUpdateRequest {

    @NotBlank(message = "Company is required")
    private String company;

    @NotBlank(message = "Job title is required")
    private String jobTitle;

    private String location;

    private WorkMode workMode;

    private JobType jobType;

    @Positive(message = "Salary must be positive")
    private Double salary;

    private String jobUrl;

    @NotNull(message = "Application date is required")
    private LocalDate applicationDate;

    private LocalDate deadline;

    private ApplicationStatus status;

    private String notes;
}