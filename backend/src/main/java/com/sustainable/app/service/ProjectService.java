package com.sustainable.app.service;

import com.sustainable.app.model.*;
import com.sustainable.app.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProjectService {

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MemberProfileRepository memberProfileRepository;

    public Project requestProject(Project project) {
        project.setStatus(ProjectStatus.APPROVED);
        return projectRepository.save(project);
    }

    public List<Project> getPendingProjects() {
        return projectRepository.findByStatus(ProjectStatus.PENDING);
    }

    public List<Project> getApprovedProjects() {
        return projectRepository.findByStatus(ProjectStatus.APPROVED);
    }

    public List<Project> getOrganizerProjects(Long organizerId) {
        return projectRepository.findByOrganizerId(organizerId);
    }

    public Project updateStatus(Long projectId, ProjectStatus status) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        project.setStatus(status);
        return projectRepository.save(project);
    }

    @Transactional
    public Enrollment enrollMember(Long projectId, Long memberId) {
        // Check if already enrolled
        if (enrollmentRepository.existsByMemberIdAndProjectId(memberId, projectId)) {
            throw new RuntimeException("Already enrolled in this project");
        }

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        MemberProfile profile = memberProfileRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Member profile not found"));

        // Create enrollment
        Enrollment enrollment = new Enrollment();
        enrollment.setMemberId(memberId);
        enrollment.setProjectId(projectId);
        enrollment.setPointsEarned(project.getRewardPoints());

        // Update member's reward points in the separate table
        profile.setRewardPoints(profile.getRewardPoints() + project.getRewardPoints());
        memberProfileRepository.save(profile);

        return enrollmentRepository.save(enrollment);
    }

    public List<Enrollment> getMemberEnrollments(Long memberId) {
        return enrollmentRepository.findByMemberId(memberId);
    }

    public MemberProfile getMemberProfile(Long memberId) {
        return memberProfileRepository.findById(memberId).orElse(null);
    }
}
