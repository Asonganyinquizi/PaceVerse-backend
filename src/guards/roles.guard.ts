// src/guards/roles.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "./roles.decorator";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // get required roles from decorator
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // if no roles required — allow everyone through
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const { user } = context.switchToHttp().getRequest();

    if (!user) {
      throw new ForbiddenException("You must be logged in");
    }

    // ✅ check primary role
    const hasRole = requiredRoles.includes(user.role);

    // ✅ also check secondary roles (isMentor, isTutor, isInstructor)
    const hasSecondaryRole =
      (requiredRoles.includes("MENTOR")     && user.isMentor)     ||
      (requiredRoles.includes("TUTOR")      && user.isTutor)      ||
      (requiredRoles.includes("INSTRUCTOR") && user.isInstructor);

    if (!hasRole && !hasSecondaryRole) {
      throw new ForbiddenException(
        `Access denied. Required role: ${requiredRoles.join(" or ")}`,
      );
    }

    return true;
  }
}