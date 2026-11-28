import { getUserByIdUseCase } from "@/lib/domain/usecases/users/get_user_by_id.usecase";
import { deleteUserUseCase } from "@/lib/domain/usecases/users/delete_user.usecase";
import { getUserRoleUseCase } from "@/lib/domain/usecases/users/get_user_role.usecase";
import { updateUserUseCase } from "@/lib/domain/usecases/users/update_user.usecase";
import { getUsersUseCase } from "@/lib/domain/usecases/users/get_user.usecase";
import type { UpdateUserInput } from "@/lib/entities/user.type";

export async function getUsers() {
  return getUsersUseCase();
}

export async function getUserById(userId: string) {
  return getUserByIdUseCase(userId);
}

export async function deleteUser(userId: string) {
  return deleteUserUseCase(userId);
}

export async function getUserRole(userId: string) {
  return getUserRoleUseCase(userId);
}

export async function updateUser(input: UpdateUserInput) {
  return updateUserUseCase(input);
}
