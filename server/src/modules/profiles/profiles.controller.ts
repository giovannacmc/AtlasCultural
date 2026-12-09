import type { Request, Response } from "express";
import { z } from "zod";
import { getUserId } from "../../middlewares/requireAuth.js";
import {
  followUser,
  getPublicProfile,
  listFollowers,
  listFollowing,
  searchPeople,
  unfollowUser,
} from "./profiles.service.js";

const profileParamsSchema = z.object({
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,20}$/, "Perfil inválido"),
});

const peopleSearchSchema = z.object({
  q: z.string().trim().min(2, "Digite pelo menos 2 letras").max(40),
});

export async function searchPeopleController(request: Request, response: Response) {
  const { q } = peopleSearchSchema.parse(request.query);
  response.json(await searchPeople(q, getUserId(request)));
}

function readUsername(request: Request) {
  return profileParamsSchema.parse(request.params).username;
}

export async function getProfileController(request: Request, response: Response) {
  response.json(await getPublicProfile(readUsername(request), request.userId));
}

export async function followController(request: Request, response: Response) {
  await followUser(getUserId(request), readUsername(request));
  response.status(204).end();
}

export async function unfollowController(request: Request, response: Response) {
  await unfollowUser(getUserId(request), readUsername(request));
  response.status(204).end();
}

export async function listFollowersController(request: Request, response: Response) {
  response.json(await listFollowers(readUsername(request)));
}

export async function listFollowingController(request: Request, response: Response) {
  response.json(await listFollowing(readUsername(request)));
}
