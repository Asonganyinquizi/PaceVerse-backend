// src/guards/owner.guard.ts
// Ensures user can only modify their OWN resources
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";

@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user    = request.user;
    const userId  = request.params.userId || request.params.id;

    // ✅ admins can access anything
    if (user.role === "ADMIN") return true;

    // ✅ user can only access their own resources
    if (user.id !== userId) {
      throw new ForbiddenException(
        "You can only access your own resources",
      );
    }

    return true;
  }
}