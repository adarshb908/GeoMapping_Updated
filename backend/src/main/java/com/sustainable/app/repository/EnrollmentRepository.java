package com.sustainable.app.repository;

import com.sustainable.app.model.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByMemberId(Long memberId);

    List<Enrollment> findByProjectId(Long projectId);

    boolean existsByMemberIdAndProjectId(Long memberId, Long projectId);
}
