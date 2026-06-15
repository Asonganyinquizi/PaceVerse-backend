// src/guards/roles.decorator.ts
import { SetMetadata } from "@nestjs/common";

export const ROLES_KEY = "roles";

// ✅ use like: @Roles("ADMIN", "INSTRUCTOR")
export const Roles = (...roles: string[]) =>
  SetMetadata(ROLES_KEY, roles);

// ✅ shorthand decorators for common roles
export const AdminOnly       = () => Roles("ADMIN");
export const InstructorOnly  = () => Roles("ADMIN", "INSTRUCTOR");
export const MentorOnly      = () => Roles("ADMIN", "MENTOR", "TUTOR");
export const StudentAndAbove = () => Roles("ADMIN", "INSTRUCTOR", "MENTOR", "TUTOR", "STUDENT");