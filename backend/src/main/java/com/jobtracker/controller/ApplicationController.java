package com.jobtracker.controller;

import com.jobtracker.dto.ApplicationCreateRequest;
import com.jobtracker.dto.ApplicationResponse;
import com.jobtracker.dto.ApplicationUpdateRequest;
import com.jobtracker.dto.StatusUpdateRequest;
import com.jobtracker.security.UserPrincipal;
import com.jobtracker.service.ApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping
    public ResponseEntity<ApplicationResponse> create(@AuthenticationPrincipal UserPrincipal principal,
                                                        @Valid @RequestBody ApplicationCreateRequest request) {
        ApplicationResponse response = applicationService.create(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<ApplicationResponse>> getAll(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(applicationService.getAll(principal.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApplicationResponse> getOne(@AuthenticationPrincipal UserPrincipal principal,
                                                        @PathVariable Long id) {
        return ResponseEntity.ok(applicationService.getOne(principal.getId(), id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApplicationResponse> update(@AuthenticationPrincipal UserPrincipal principal,
                                                        @PathVariable Long id,
                                                        @Valid @RequestBody ApplicationUpdateRequest request) {
        return ResponseEntity.ok(applicationService.update(principal.getId(), id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApplicationResponse> updateStatus(@AuthenticationPrincipal UserPrincipal principal,
                                                              @PathVariable Long id,
                                                              @Valid @RequestBody StatusUpdateRequest request) {
        return ResponseEntity.ok(applicationService.updateStatus(principal.getId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal UserPrincipal principal,
                                        @PathVariable Long id) {
        applicationService.delete(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}