package com.jobtracker;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobtracker.dto.*;
import com.jobtracker.entity.enums.ApplicationStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApplicationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String tokenUserA;
    private String tokenUserB;

    @BeforeEach
    void setUp() throws Exception {
        tokenUserA = registerAndLogin("userA@example.com");
        tokenUserB = registerAndLogin("userB@example.com");
    }

    private String registerAndLogin(String email) throws Exception {
        RegisterRequest registerRequest = new RegisterRequest();
        registerRequest.setName("Test User");
        registerRequest.setEmail(email);
        registerRequest.setPassword("password123");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)));

        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setEmail(email);
        loginRequest.setPassword("password123");

        String responseBody = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andReturn().getResponse().getContentAsString();

        AuthResponse authResponse = objectMapper.readValue(responseBody, AuthResponse.class);
        return authResponse.getToken();
    }

    private ApplicationCreateRequest sampleCreateRequest() {
        ApplicationCreateRequest request = new ApplicationCreateRequest();
        request.setCompany("Google");
        request.setJobTitle("Software Engineer");
        request.setApplicationDate(LocalDate.now());
        request.setStatus(ApplicationStatus.SAVED);
        return request;
    }

    @Test
    void unauthenticatedRequestIsRejected() throws Exception {
        mockMvc.perform(get("/api/applications"))
                .andExpect(status().isForbidden());
    }

    @Test
    void createAndFetchApplication() throws Exception {
        String response = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleCreateRequest())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.company").value("Google"))
                .andReturn().getResponse().getContentAsString();

        ApplicationResponse created = objectMapper.readValue(response, ApplicationResponse.class);

        mockMvc.perform(get("/api/applications/" + created.getId())
                        .header("Authorization", "Bearer " + tokenUserA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.jobTitle").value("Software Engineer"));
    }

    @Test
    void updateApplication() throws Exception {
        String response = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleCreateRequest())))
                .andReturn().getResponse().getContentAsString();

        ApplicationResponse created = objectMapper.readValue(response, ApplicationResponse.class);

        ApplicationUpdateRequest updateRequest = new ApplicationUpdateRequest();
        updateRequest.setCompany("Amazon");
        updateRequest.setJobTitle("Backend Engineer");
        updateRequest.setApplicationDate(LocalDate.now());

        mockMvc.perform(put("/api/applications/" + created.getId())
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.company").value("Amazon"));
    }

    @Test
    void deleteApplication() throws Exception {
        String response = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleCreateRequest())))
                .andReturn().getResponse().getContentAsString();

        ApplicationResponse created = objectMapper.readValue(response, ApplicationResponse.class);

        mockMvc.perform(delete("/api/applications/" + created.getId())
                        .header("Authorization", "Bearer " + tokenUserA))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/applications/" + created.getId())
                        .header("Authorization", "Bearer " + tokenUserA))
                .andExpect(status().isNotFound());
    }

    @Test
    void changeApplicationStatus() throws Exception {
        String response = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleCreateRequest())))
                .andReturn().getResponse().getContentAsString();

        ApplicationResponse created = objectMapper.readValue(response, ApplicationResponse.class);

        StatusUpdateRequest statusRequest = new StatusUpdateRequest();
        statusRequest.setStatus(ApplicationStatus.INTERVIEW);

        mockMvc.perform(patch("/api/applications/" + created.getId() + "/status")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(statusRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INTERVIEW"));
    }

    @Test
    void userCannotAccessAnotherUsersApplication() throws Exception {
        String response = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleCreateRequest())))
                .andReturn().getResponse().getContentAsString();

        ApplicationResponse created = objectMapper.readValue(response, ApplicationResponse.class);

        mockMvc.perform(get("/api/applications/" + created.getId())
                        .header("Authorization", "Bearer " + tokenUserB))
                .andExpect(status().isNotFound());
    }

    @Test
    void dragDropFlowUpdatesStatusInDatabase() throws Exception {
        // Create application with APPLIED status
        ApplicationCreateRequest createRequest = sampleCreateRequest();
        createRequest.setStatus(ApplicationStatus.APPLIED);

        String response = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest)))
                .andReturn().getResponse().getContentAsString();

        ApplicationResponse created = objectMapper.readValue(response, ApplicationResponse.class);

        // Simulate drag from APPLIED -> INTERVIEW via PATCH
        StatusUpdateRequest statusRequest = new StatusUpdateRequest();
        statusRequest.setStatus(ApplicationStatus.INTERVIEW);

        mockMvc.perform(patch("/api/applications/" + created.getId() + "/status")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(statusRequest)))
                .andExpect(status().isOk());

        // Verify persisted
        mockMvc.perform(get("/api/applications/" + created.getId())
                        .header("Authorization", "Bearer " + tokenUserA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INTERVIEW"));
    }
}