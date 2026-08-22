package com.dayflow.employee_service.controller;

import com.dayflow.employee_service.model.LeaveRequest;
import com.dayflow.employee_service.repository.LeaveRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leave")
@CrossOrigin(origins = "*")
public class LeaveController {

    @Autowired
    private LeaveRequestRepository leaveRequestRepository;

    @GetMapping
    public List<LeaveRequest> getLeaves(@RequestParam(required = false) String employeeId) {
        if (employeeId != null && !employeeId.isEmpty()) {
            return leaveRequestRepository.findByEmployeeId(employeeId);
        }
        return leaveRequestRepository.findAll();
    }

    @PostMapping
    public LeaveRequest applyLeave(@RequestBody LeaveRequest leaveRequest) {
        if (leaveRequest.getStatus() == null || leaveRequest.getStatus().isEmpty()) {
            leaveRequest.setStatus("Pending");
        }
        return leaveRequestRepository.save(leaveRequest);
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<LeaveRequest> approveLeave(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        return leaveRequestRepository.findById(id)
                .map(leave -> {
                    leave.setStatus("Approved");
                    if (body != null && body.containsKey("adminComment")) {
                        leave.setAdminComment(body.get("adminComment"));
                    }
                    return ResponseEntity.ok(leaveRequestRepository.save(leave));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<LeaveRequest> rejectLeave(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        return leaveRequestRepository.findById(id)
                .map(leave -> {
                    leave.setStatus("Rejected");
                    if (body != null && body.containsKey("adminComment")) {
                        leave.setAdminComment(body.get("adminComment"));
                    }
                    return ResponseEntity.ok(leaveRequestRepository.save(leave));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
