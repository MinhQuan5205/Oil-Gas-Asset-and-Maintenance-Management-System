export enum UserVerifyStatus {
  Unverified, // chưa xác thực email, mặc định = 0
  Verified, // đã xác thực email
  Banned // bị khóa
}
export enum TokenType {
  AccessToken,
  RefreshToken,
  ForgotPasswordToken,
  EmailVerifyToken
}

export enum UserStatus {
  Active = 'active',
  Deleted = 'inactive',
  Banned = 'banned'
}

export enum EquipmentStatus {
  Active = 'active',
  InActive = 'inactive',
  Maintenance = 'maintenance'
}

export enum EquipmentType {
  Pump = 'pump',
  Valve = 'valve',
  Compressor = 'compressor',
  Motor = 'motor',
  Tank = 'tank'
}

export enum InstrumentStatus {
  Active = 'active',
  Inactive = 'inactive',
  Maintenance = 'maintenance'
}

export enum AssignedLocation {
  Well = 'well',
  Pipeline = 'pipeline',
  Warehouse = 'warehouse',
  Platform = 'platform'
}
export enum WareHouseStatus {
  Active = 'active',
  Inactive = 'inactive'
}

export enum Role {
  Admin = 'admin',
  Supervisor = 'supervisor',
  Engineer = 'engineer'
}

export enum AssignmentRoleType {
  Primary = 'primary',
  Support = 'support'
}

// Các loại hình bảo trì thiết bị
export enum MaintenanceType {
  URGENT = 'urgent', // Cảnh báo (Có thiết bị warning)
  PERIODIC = 'periodic' // Định kỳ
}

// Mức độ ưu tiên của công việc
export enum PriorityLevel {
  LOW = 'low', // Thấp (Không gấp)
  MEDIUM = 'medium', // Trung bình (Bình thường)
  HIGH = 'high', // Cao (Cần ưu tiên xử lý sớm)
  CRITICAL = 'critical' // Khẩn cấp (Nguy cơ rủi ro cao, ví dụ: rò rỉ khí)
}

// Trạng thái của lịch bảo trì
export enum MaintenanceStatus {
  SCHEDULE = 'schedule', // Chờ duyệt kế hoạch
  IN_PROGRESS = 'in_progress', // Đã được duyệt, kỹ sư đang làm
  SUBMIT_REPORT = 'submit_report', // Chờ duyệt báo cáo
  COMPLETED = 'completed', // Hoàn thành
  CANCELLED = 'cancelled' // Bị hủy
}

// Kết quả sau khi hiệu chuẩn/kiểm tra
export enum CalibrationResult {
  PASSED = 'passed', // Đạt (Thiết bị hoạt động tốt, sai số trong mức cho phép)
  FAILED = 'failed', // Không đạt (Sai số lớn, hỏng hóc)
  NEEDS_MONITORING = 'needs_monitoring' // Cần theo dõi thêm (Tạm ổn nhưng có dấu hiệu bất thường)
}

export enum LocationType {
  INVENTORY = 'inventory',
  WAREHOUSE = 'warehouse',
  INSTRUMENT = 'instrument'
}

export enum InstrumentLocationType {
  Well = 'Well', //Điểm khai thác (Đầu nguồn) Đang vận hành
  Pipeline = 'Pipeline', //Hệ thống vận chuyển	Đang vận hành
  Warehouse = 'Warehouse', //Kho lưu trữ	Lưu kho (Chờ/Sửa chữa)
  Field = 'Field' //Khu vực thực địa	Đang vận hành
}

export enum NotificationType {
  SCHEDULE_CREATED = 'schedule_created', // Đơn mới được tạo
  SCHEDULE_APPROVED = 'schedule_approved', // Kế hoạch được duyệt
  SCHEDULE_REJECTED = 'schedule_rejected', // Kế hoạch bị từ chối
  REPORT_SUBMITTED = 'report_submitted', // Báo cáo được gửi
  REPORT_APPROVED = 'report_approved', // Báo cáo được duyệt
  REPORT_REJECTED = 'report_rejected', // Báo cáo bị từ chối
  TASK_COMPLETED = 'task_completed' // Tác vụ hoàn thành
}

export enum ActionOfSupervisorAndAdmin {
  APPROVE = 'approve',
  REJECT = 'reject'
}
