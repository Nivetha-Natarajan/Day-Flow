package com.dayflow.employee_service;

import com.dayflow.employee_service.model.Employee;
import com.dayflow.employee_service.model.Attendance;
import com.dayflow.employee_service.model.LeaveRequest;
import com.dayflow.employee_service.repository.EmployeeRepository;
import com.dayflow.employee_service.repository.AttendanceRepository;
import com.dayflow.employee_service.repository.LeaveRequestRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.util.List;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner initEmployeeDb(
            EmployeeRepository empRepo, 
            AttendanceRepository attRepo,
            LeaveRequestRepository leaveRepo) {
        return args -> {
            // 1. Employees List
            List<Employee> employees = List.of(
                createEmp("EMP178738825651", "Sherin", "sherin155@kce.ac.in", "IT", "Software Engineer", "Active", 65000, 12000, 4000),
                createEmp("EMP1787390024198", "Mohan", "mohan110@kce.ac.in", "Software", "Software Developer", "Active", 58000, 10000, 3500),
                createEmp("EMP178739145623", "Arun", "arun123@kce.ac.in", "IT", "Full Stack Developer", "Active", 70000, 15000, 5000),
                createEmp("EMP178739287451", "Priya", "priya124@kce.ac.in", "HR", "HR Executive", "Active", 50000, 8000, 3000),
                createEmp("EMP178739368912", "Kavin", "kavin125@kce.ac.in", "Software", "Backend Developer", "Active", 62000, 11000, 4200),
                createEmp("EMP178739452781", "Divya", "divya126@kce.ac.in", "Finance", "Financial Analyst", "Active", 55000, 9000, 3800),
                createEmp("EMP178739534216", "Rahul", "rahul127@kce.ac.in", "IT", "Frontend Developer", "Active", 59000, 10500, 4000),
                createEmp("EMP178739618453", "Harish", "harish128@kce.ac.in", "Software", "Software Engineer", "Active", 64000, 12000, 4500),
                createEmp("EMP178739704821", "Nithya", "nithya129@kce.ac.in", "HR", "HR Coordinator", "Active", 48000, 7500, 2800),
                createEmp("EMP178739856214", "Sanjay", "sanjay130@kce.ac.in", "IT", "DevOps Engineer", "Active", 75000, 16000, 5500),
                createEmp("EMP178739941582", "Anjali", "anjali131@kce.ac.in", "Marketing", "Marketing Executive", "Active", 46000, 7000, 2500),
                createEmp("EMP178740025613", "Vishal", "vishal132@kce.ac.in", "Software", "Java Developer", "Active", 66000, 13000, 4800),
                createEmp("EMP178740118492", "Keerthi", "keerthi133@kce.ac.in", "IT", "Data Analyst", "Active", 57000, 9500, 3700),
                createEmp("EMP178740263751", "Naveen", "naveen134@kce.ac.in", "Software", "QA Engineer", "Active", 52000, 8500, 3200),
                createEmp("EMP178740347826", "Sneha", "sneha135@kce.ac.in", "Finance", "Accountant", "Active", 51000, 8200, 3100),
                createEmp("EMP178740452913", "Ashwin", "ashwin136@kce.ac.in", "IT", "Cloud Engineer", "Active", 72000, 15500, 5200),
                createEmp("EMP178740538421", "Meena", "meena137@kce.ac.in", "HR", "HR Assistant", "Active", 44000, 6500, 2200),
                createEmp("EMP178740621735", "Ajay", "ajay138@kce.ac.in", "Software", "UI/UX Developer", "Active", 58000, 10000, 3600),
                createEmp("EMP178740714268", "Kavya", "kavya139@kce.ac.in", "IT", "System Engineer", "Active", 61000, 11500, 4100),
                createEmp("EMP178740825391", "Dinesh", "dinesh140@kce.ac.in", "Software", "Mobile App Developer", "Active", 67000, 13500, 4900)
            );

            for (Employee e : employees) {
                if (empRepo.findById(e.getId()).isEmpty()) {
                    empRepo.save(e);
                }
            }
            System.out.println("Inserted 20 employees into MySQL (dayflow_employees.employees)!");

            // 2. Realistic Attendance History
            if (attRepo.count() < 10) {
                String today = LocalDate.now().toString();
                String yday = LocalDate.now().minusDays(1).toString();
                String d2 = LocalDate.now().minusDays(2).toString();

                for (Employee e : employees) {
                    // Today
                    Attendance a1 = new Attendance();
                    a1.setEmployeeId(e.getId());
                    a1.setEmployeeName(e.getName());
                    a1.setDate(today);
                    a1.setCheckIn("09:00 AM");
                    a1.setCheckOut("05:30 PM");
                    a1.setWorkingHours("8h 30m");
                    a1.setStatus("Present");
                    attRepo.save(a1);

                    // Yesterday
                    Attendance a2 = new Attendance();
                    a2.setEmployeeId(e.getId());
                    a2.setEmployeeName(e.getName());
                    a2.setDate(yday);
                    a2.setCheckIn("08:55 AM");
                    a2.setCheckOut("05:15 PM");
                    a2.setWorkingHours("8h 20m");
                    a2.setStatus("Present");
                    attRepo.save(a2);

                    // 2 days ago
                    Attendance a3 = new Attendance();
                    a3.setEmployeeId(e.getId());
                    a3.setEmployeeName(e.getName());
                    a3.setDate(d2);
                    a3.setCheckIn("09:10 AM");
                    a3.setCheckOut("05:00 PM");
                    a3.setWorkingHours("7h 50m");
                    a3.setStatus("Present");
                    attRepo.save(a3);
                }
                System.out.println("Inserted multi-day attendance history in MySQL (dayflow_employees.attendance)!");
            }

            // 3. Realistic Leave Requests History
            if (leaveRepo.count() < 5) {
                leaveRepo.save(createLeave("EMP178739145623", "Arun", "Sick Leave", "2026-08-18", "2026-08-19", 2, "Viral fever and resting", "Approved", "Get well soon"));
                leaveRepo.save(createLeave("EMP178739287451", "Priya", "Paid Leave", "2026-08-25", "2026-08-27", 3, "Family vacation travel", "Pending", null));
                leaveRepo.save(createLeave("EMP178739452781", "Divya", "Casual Leave", "2026-08-20", "2026-08-20", 1, "Personal appointment", "Approved", "Approved"));
                leaveRepo.save(createLeave("EMP178739856214", "Sanjay", "Paid Leave", "2026-08-15", "2026-08-16", 2, "Attending tech conference", "Approved", "Approved"));
                leaveRepo.save(createLeave("EMP178740118492", "Keerthi", "Sick Leave", "2026-08-23", "2026-08-24", 2, "Medical checkup", "Pending", null));
                leaveRepo.save(createLeave("EMP178740452913", "Ashwin", "Casual Leave", "2026-08-10", "2026-08-10", 1, "Personal work", "Rejected", "Critical project release on that day"));
                leaveRepo.save(createLeave("EMP178740825391", "Dinesh", "Paid Leave", "2026-08-28", "2026-08-30", 3, "Family function in hometown", "Pending", null));
                System.out.println("Inserted leave request history in MySQL (dayflow_employees.leave_requests)!");
            }
        };
    }

    private Employee createEmp(String id, String name, String email, String dept, String title, String status, double basic, double allow, double deduct) {
        Employee emp = new Employee();
        emp.setId(id);
        emp.setName(name);
        emp.setEmail(email);
        emp.setDepartment(dept);
        emp.setJobTitle(title);
        emp.setRole("EMPLOYEE");
        emp.setStatus(status);
        emp.setJoiningDate("2024-02-01");
        emp.setPhone("+91 98765 43210");
        emp.setAddress("Coimbatore, Tamil Nadu");
        emp.setManager("Nivetha N");
        emp.setBasicSalary(basic);
        emp.setAllowances(allow);
        emp.setDeductions(deduct);
        return emp;
    }

    private LeaveRequest createLeave(String empId, String empName, String type, String start, String end, int days, String reason, String status, String comment) {
        LeaveRequest l = new LeaveRequest();
        l.setEmployeeId(empId);
        l.setEmployeeName(empName);
        l.setLeaveType(type);
        l.setStartDate(start);
        l.setEndDate(end);
        l.setDays(days);
        l.setReason(reason);
        l.setStatus(status);
        l.setAdminComment(comment);
        return l;
    }
}
