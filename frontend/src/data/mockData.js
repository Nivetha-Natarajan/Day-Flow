export const mockUsers = [
  {
    id: 'EMP001',
    name: 'John Doe',
    email: 'john.doe@example.com',
    password: 'password123',
    role: 'EMPLOYEE',
    department: 'IT',
    jobTitle: 'Software Engineer',
    joiningDate: '2023-01-15',
    status: 'Active',
    phone: '+1 234 567 8900',
    address: '123 Tech St, Silicon Valley, CA',
    manager: 'Sarah Connor',
    basicSalary: 60000,
    allowances: 15000,
    deductions: 5000,
  },
  {
    id: 'EMP002',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    password: 'password123',
    role: 'EMPLOYEE',
    department: 'Design',
    jobTitle: 'UX Designer',
    joiningDate: '2023-03-20',
    status: 'Active',
    phone: '+1 345 678 9012',
    address: '456 Creative Ave, San Francisco, CA',
    manager: 'Emily Chen',
    basicSalary: 55000,
    allowances: 10000,
    deductions: 4000,
  },
  {
    id: 'EMP003',
    name: 'Mike Ross',
    email: 'mike.ross@example.com',
    password: 'password123',
    role: 'EMPLOYEE',
    department: 'Legal',
    jobTitle: 'Legal Associate',
    joiningDate: '2023-06-10',
    status: 'On Leave',
    phone: '+1 456 789 0123',
    address: '789 Law Blvd, New York, NY',
    manager: 'Harvey Specter',
    basicSalary: 70000,
    allowances: 20000,
    deductions: 6000,
  },
  {
    id: 'ADM001',
    name: 'Admin User',
    email: 'admin@dayflow.com',
    password: 'adminpassword',
    role: 'ADMIN',
    department: 'HR',
    jobTitle: 'HR Manager',
    joiningDate: '2022-05-01',
    status: 'Active',
    phone: '+1 987 654 3210',
    address: '456 HR Blvd, Corporate City, NY',
    manager: 'CEO',
    basicSalary: 80000,
    allowances: 20000,
    deductions: 8000,
  },
  {
    id: 'ADM002',
    name: 'Nivetha Natarajan',
    email: '717824i144@kce.ac.in',
    password: 'NBnive@2711',
    role: 'ADMIN',
    department: 'HR',
    jobTitle: 'Head of HR',
    joiningDate: '2023-01-01',
    status: 'Active',
    phone: '+1 123 456 7890',
    address: 'HQ Office',
    manager: 'CEO',
    basicSalary: 95000,
    allowances: 25000,
    deductions: 9000,
  }
];

export const mockLeaveRequests = [
  { id: 1, employeeId: 'EMP001', employeeName: 'John Doe', leaveType: 'Sick Leave', startDate: '2023-10-20', endDate: '2023-10-21', days: 2, reason: 'Flu', status: 'Pending' },
  { id: 2, employeeId: 'EMP001', employeeName: 'John Doe', leaveType: 'Paid Leave', startDate: '2023-11-10', endDate: '2023-11-15', days: 5, reason: 'Vacation', status: 'Approved' },
  { id: 3, employeeId: 'EMP002', employeeName: 'Jane Smith', leaveType: 'Unpaid Leave', startDate: '2023-12-01', endDate: '2023-12-05', days: 5, reason: 'Personal matters', status: 'Pending' },
  { id: 4, employeeId: 'EMP003', employeeName: 'Mike Ross', leaveType: 'Sick Leave', startDate: '2023-11-01', endDate: '2023-11-02', days: 2, reason: 'Fever', status: 'Rejected', adminComment: 'Need medical certificate' }
];

export const mockAttendance = [
  { id: 1, employeeId: 'EMP001', employeeName: 'John Doe', date: '2023-10-18', checkIn: '09:00', checkOut: '17:00', workingHours: '8h 0m', status: 'Present' },
  { id: 2, employeeId: 'EMP001', employeeName: 'John Doe', date: '2023-10-19', checkIn: '09:15', checkOut: '17:30', workingHours: '8h 15m', status: 'Present' }
];

export const mockNotifications = [
  { id: 1, userId: 'EMP001', title: 'Leave Approved', description: 'Your leave request for Nov 10 has been approved.', time: '2 hours ago', read: false },
  { id: 2, userId: 'EMP001', title: 'Payroll Updated', description: 'Your salary slip for October is ready.', time: '1 day ago', read: true }
];
