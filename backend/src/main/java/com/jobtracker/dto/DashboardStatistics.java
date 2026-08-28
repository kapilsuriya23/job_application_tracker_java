package com.jobtracker.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatistics {
    private long total;
    private long saved;
    private long applied;
    private long assessment;
    private long interview;
    private long offer;
    private long rejected;
    private long withdrawn;
}