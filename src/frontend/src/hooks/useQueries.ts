import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import {
  ApplicationStatus,
  GraminUserRole,
  JobCategory,
  type JobPosting,
  type UserProfile,
} from "../backend.d";
import type { Principal } from "@icp-sdk/core/principal";

// ─── Profile ──────────────────────────────────────────────────────────────────

export function useOwnProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["ownProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getOwnProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRegisterProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not connected");
      await actor.registerProfile(profile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownProfile"] });
    },
  });
}

export function useUpdateProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not connected");
      await actor.registerProfile(profile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownProfile"] });
    },
  });
}

// ─── Jobs ─────────────────────────────────────────────────────────────────────

export function useBrowseActiveJobs(category: JobCategory | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["activeJobs", category],
    queryFn: async () => {
      if (!actor) return [];
      return actor.browseActiveJobs(category);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useOwnJobs() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["ownJobs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOwnJobs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllJobs() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allJobs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllJobs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateJob() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      category: JobCategory;
      salary: bigint;
      location: string;
      landmark: string;
      description: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createJob(
        data.title,
        data.category,
        data.salary,
        data.location,
        data.landmark,
        data.description
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownJobs"] });
      qc.invalidateQueries({ queryKey: ["activeJobs"] });
      qc.invalidateQueries({ queryKey: ["allJobs"] });
    },
  });
}

export function useEditJob() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { jobId: bigint; updatedJob: JobPosting }) => {
      if (!actor) throw new Error("Not connected");
      await actor.editOwnJob(data.jobId, data.updatedJob);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownJobs"] });
      qc.invalidateQueries({ queryKey: ["activeJobs"] });
      qc.invalidateQueries({ queryKey: ["allJobs"] });
    },
  });
}

export function useCloseJob() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (jobId: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.closeJob(jobId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownJobs"] });
      qc.invalidateQueries({ queryKey: ["allJobs"] });
      qc.invalidateQueries({ queryKey: ["activeJobs"] });
    },
  });
}

// ─── Applications ─────────────────────────────────────────────────────────────

export function useApplyToJob() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (jobId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.applyToJob(jobId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownApplications"] });
    },
  });
}

export function useOwnApplications() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["ownApplications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOwnApplications();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useApplicantsForJob(jobId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["applicantsForJob", jobId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getApplicantsForJob(jobId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllApplications() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allApplications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllApplications();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateApplicationStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      applicationId: bigint;
      status: ApplicationStatus;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.updateApplicationStatus(data.applicationId, data.status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allApplications"] });
      qc.invalidateQueries({ queryKey: ["ownApplications"] });
      qc.invalidateQueries({ queryKey: ["applicantsForJob"] });
    },
  });
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export function useAllUsers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allUsers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePlatformStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["platformStats"],
    queryFn: async () => {
      if (!actor) return [BigInt(0), BigInt(0), BigInt(0)] as [bigint, bigint, bigint];
      return actor.getPlatformStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetUserRole() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { user: Principal; role: GraminUserRole }) => {
      if (!actor) throw new Error("Not connected");
      await actor.setUserRole(data.user, data.role);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allUsers"] });
    },
  });
}

export function useGetUserProfile(user: Principal | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userProfile", user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return null;
      return actor.getUserProfile(user);
    },
    enabled: !!actor && !isFetching && !!user,
  });
}
