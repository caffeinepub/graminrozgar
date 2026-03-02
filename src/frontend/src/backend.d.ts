import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface JobApplication {
    id: bigint;
    status: ApplicationStatus;
    appliedAt: Time;
    applicantId: Principal;
    jobId: bigint;
}
export interface JobPosting {
    id: bigint;
    status: JobStatus;
    title: string;
    postedBy: Principal;
    salary: bigint;
    createdAt: Time;
    description: string;
    category: JobCategory;
    landmark: string;
    location: string;
}
export interface UserProfile {
    bio?: string;
    name: string;
    role: GraminUserRole;
    education?: string;
    experience?: string;
    companyName?: string;
    phone: string;
    registrationNo?: string;
    skills: Array<string>;
    location: string;
}
export enum ApplicationStatus {
    applied = "applied",
    rejected = "rejected",
    shortlisted = "shortlisted"
}
export enum GraminUserRole {
    admin = "admin",
    jobseeker = "jobseeker",
    employer = "employer"
}
export enum JobCategory {
    construction = "construction",
    other = "other",
    security = "security",
    electrician = "electrician",
    driver = "driver",
    agriculture = "agriculture"
}
export enum JobStatus {
    closed = "closed",
    active = "active"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    applyToJob(jobId: bigint): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    browseActiveJobs(category: JobCategory | null): Promise<Array<JobPosting>>;
    closeJob(jobId: bigint): Promise<void>;
    createJob(title: string, category: JobCategory, salary: bigint, location: string, landmark: string, description: string): Promise<bigint>;
    editOwnJob(jobId: bigint, updatedJob: JobPosting): Promise<void>;
    getAllApplications(): Promise<Array<JobApplication>>;
    getAllJobs(): Promise<Array<JobPosting>>;
    getAllUsers(): Promise<Array<UserProfile>>;
    getApplicantsForJob(jobId: bigint): Promise<Array<JobApplication>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getOwnApplications(): Promise<Array<JobApplication>>;
    getOwnJobs(): Promise<Array<JobPosting>>;
    getOwnProfile(): Promise<UserProfile | null>;
    getPlatformStats(): Promise<[bigint, bigint, bigint]>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    registerProfile(profile: UserProfile): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setUserRole(user: Principal, role: GraminUserRole): Promise<void>;
    updateApplicationStatus(applicationId: bigint, status: ApplicationStatus): Promise<void>;
}
