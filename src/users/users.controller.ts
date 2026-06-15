import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from "@nestjs/common";
import { UsersService } from "./users.service";
import { UpdateUserDto } from "./dto/update-user.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@UseGuards(JwtAuthGuard) //  all routes in this controller require a valid JWT
@Controller("users")
export class UsersController {
  constructor(private usersService: UsersService) {}

  // GET /users/me — get current logged in user profile
  @Get("me")
  getMe(@Request() req: any) {
    return this.usersService.getMe(req.user.id);
  }

  // PATCH /users/me — update current logged in user profile
  @Patch("me")
  updateMe(@Request() req: any, @Body() dto: UpdateUserDto) {
    return this.usersService.updateMe(req.user.id, dto);
  }

  // GET /users — get all users (admin only — role guard added in step 11)
  @Get()
  getAllUsers() {
    return this.usersService.getAllUsers();
  }

  // POST /users/search-log
  @Post("search-log")
  logSearchQuery(@Request() req: any, @Body("query") query: string) {
    return this.usersService.logSearchQuery(req.user.id, query);
  }

  // GET /users/search-trending
  @Get("search-trending")
  getTrendingSearches(@Request() req: any) {
    return this.usersService.getTrendingSearches(req.user.id);
  }

  // GET /users/:id — get any user by id
  @Get(":id")
  getUserById(@Param("id") id: string) {
    return this.usersService.getUserById(id);
  }

  // DELETE /users/:id — delete user (admin only — role guard added in step 11)
  @Delete(":id")
  deleteUser(@Param("id") id: string) {
    return this.usersService.deleteUser(id);
  }
}