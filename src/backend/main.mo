import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import List "mo:core/List";
import Option "mo:core/Option";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  public type GraminUserRole = { #admin; #employer; #jobseeker };
  public type JobCategory = { #driver; #agriculture; #construction; #electrician; #security; #other };
  public type JobStatus = { #active; #closed };
  public type ApplicationStatus = { #applied; #shortlisted; #rejected };

  public type UserProfile = {
    name : Text;
    phone : Text;
    location : Text;
    role : GraminUserRole;
    companyName : ?Text;
    registrationNo : ?Text;
    bio : ?Text;
    education : ?Text;
    experience : ?Text;
    skills : [Text];
  };

  public type JobPosting = {
    id : Nat;
    title : Text;
    category : JobCategory;
    salary : Nat;
    location : Text;
    landmark : Text;
    description : Text;
    status : JobStatus;
    postedBy : Principal;
    createdAt : Time.Time;
  };

  public type JobApplication = {
    id : Nat;
    jobId : Nat;
    applicantId : Principal;
    status : ApplicationStatus;
    appliedAt : Time.Time;
  };

  module JobPosting {
    public func compare(job1 : JobPosting, job2 : JobPosting) : Order.Order {
      Nat.compare(job1.id, job2.id);
    };
  };

  module JobApplication {
    public func compare(app1 : JobApplication, app2 : JobApplication) : Order.Order {
      Nat.compare(app1.id, app2.id);
    };
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let jobPostings = Map.empty<Nat, JobPosting>();
  let jobApplications = Map.empty<Nat, JobApplication>();

  var nextJobId = 1;
  var nextApplicationId = 1;

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Helper function to check if caller has a specific Gramin role
  private func hasGraminRole(caller : Principal, requiredRole : GraminUserRole) : Bool {
    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) { profile.role == requiredRole };
    };
  };

  // Helper function to check if caller is a Gramin admin
  private func isGraminAdmin(caller : Principal) : Bool {
    hasGraminRole(caller, #admin);
  };

  // Helper function to check if caller is an employer
  private func isEmployer(caller : Principal) : Bool {
    hasGraminRole(caller, #employer);
  };

  // Helper function to check if caller is a jobseeker
  private func isJobseeker(caller : Principal) : Bool {
    hasGraminRole(caller, #jobseeker);
  };

  // Required frontend functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // Register or update own profile - requires authentication
  public shared ({ caller }) func registerProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can register profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Get own profile - requires authentication
  public query ({ caller }) func getOwnProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view profiles");
    };
    userProfiles.get(caller);
  };

  // Admin only: Get all users
  public query ({ caller }) func getAllUsers() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    userProfiles.values().toArray();
  };

  // Admin only: Set user role
  public shared ({ caller }) func setUserRole(user : Principal, role : GraminUserRole) : async () {
    // First check AccessControl admin permission
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    // Then check Gramin admin role
    if (not (isGraminAdmin(caller))) {
      Runtime.trap("Unauthorized: Only Gramin admins can set user roles");
    };
    switch (userProfiles.get(user)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?profile) {
        let updatedProfile = { profile with role };
        userProfiles.add(user, updatedProfile);
      };
    };
  };

  // Employer only: Create job
  public shared ({ caller }) func createJob(
    title : Text,
    category : JobCategory,
    salary : Nat,
    location : Text,
    landmark : Text,
    description : Text
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create jobs");
    };
    if (not (isEmployer(caller))) {
      Runtime.trap("Unauthorized: Only employers can create jobs");
    };
    let jobId = nextJobId;
    let job : JobPosting = {
      id = jobId;
      title;
      category;
      salary;
      location;
      landmark;
      description;
      status = #active;
      postedBy = caller;
      createdAt = Time.now();
    };
    jobPostings.add(jobId, job);
    nextJobId += 1;
    jobId;
  };

  // Employer only: Edit own job
  public shared ({ caller }) func editOwnJob(jobId : Nat, updatedJob : JobPosting) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can edit jobs");
    };
    if (not (isEmployer(caller))) {
      Runtime.trap("Unauthorized: Only employers can edit jobs");
    };
    switch (jobPostings.get(jobId)) {
      case (null) { Runtime.trap("Job does not exist") };
      case (?existingJob) {
        if (existingJob.postedBy != caller) {
          Runtime.trap("Unauthorized: Can only edit own jobs");
        };
        jobPostings.add(jobId, updatedJob);
      };
    };
  };

  // Employer only: Close job
  public shared ({ caller }) func closeJob(jobId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can close jobs");
    };
    if (not (isEmployer(caller))) {
      Runtime.trap("Unauthorized: Only employers can close jobs");
    };
    switch (jobPostings.get(jobId)) {
      case (null) { Runtime.trap("Job does not exist") };
      case (?existingJob) {
        if (existingJob.postedBy != caller) {
          Runtime.trap("Unauthorized: Can only close own jobs");
        };
        let updatedJob = { existingJob with status = #closed };
        jobPostings.add(jobId, updatedJob);
      };
    };
  };

  // Employer only: Get own jobs
  public query ({ caller }) func getOwnJobs() : async [JobPosting] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view jobs");
    };
    if (not (isEmployer(caller))) {
      Runtime.trap("Unauthorized: Only employers can view their jobs");
    };
    jobPostings.values().toArray().filter(func(job) { job.postedBy == caller });
  };

  // Employer only: Get applicants for a job
  public query ({ caller }) func getApplicantsForJob(jobId : Nat) : async [JobApplication] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view applicants");
    };
    if (not (isEmployer(caller))) {
      Runtime.trap("Unauthorized: Only employers can view applicants");
    };
    switch (jobPostings.get(jobId)) {
      case (null) { Runtime.trap("Job does not exist") };
      case (?job) {
        if (job.postedBy != caller) {
          Runtime.trap("Unauthorized: Can only view applicants for own jobs");
        };
        jobApplications.values().toArray().filter(func(app) { app.jobId == jobId });
      };
    };
  };

  // Employer only: Update application status
  public shared ({ caller }) func updateApplicationStatus(applicationId : Nat, status : ApplicationStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update applications");
    };
    if (not (isEmployer(caller))) {
      Runtime.trap("Unauthorized: Only employers can update application status");
    };
    switch (jobApplications.get(applicationId)) {
      case (null) { Runtime.trap("Application does not exist") };
      case (?application) {
        switch (jobPostings.get(application.jobId)) {
          case (null) { Runtime.trap("Job does not exist") };
          case (?job) {
            if (job.postedBy != caller) {
              Runtime.trap("Unauthorized: Can only update applications for own jobs");
            };
            let updatedApplication = { application with status };
            jobApplications.add(applicationId, updatedApplication);
          };
        };
      };
    };
  };

  // Public: Browse active jobs (no authentication required for rural youth to browse)
  public query ({ caller }) func browseActiveJobs(category : ?JobCategory) : async [JobPosting] {
    let activeJobs = jobPostings.values().toArray().filter(func(job) { job.status == #active });
    switch (category) {
      case (null) { activeJobs };
      case (?cat) { activeJobs.filter(func(job) { job.category == cat }) };
    };
  };

  // Jobseeker only: Apply to job
  public shared ({ caller }) func applyToJob(jobId : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can apply to jobs");
    };
    if (not (isJobseeker(caller))) {
      Runtime.trap("Unauthorized: Only jobseekers can apply to jobs");
    };
    switch (jobPostings.get(jobId)) {
      case (null) { Runtime.trap("Job does not exist") };
      case (?job) {
        if (job.status != #active) {
          Runtime.trap("Cannot apply to closed job");
        };

        let existingApplication = jobApplications.values().toArray().find(
          func(a) { a.jobId == jobId and a.applicantId == caller }
        );

        switch (existingApplication) {
          case (?_) { Runtime.trap("Already applied to this job") };
          case (null) {
            let applicationId = nextApplicationId;
            let application : JobApplication = {
              id = applicationId;
              jobId;
              applicantId = caller;
              status = #applied;
              appliedAt = Time.now();
            };
            jobApplications.add(applicationId, application);
            nextApplicationId += 1;
            applicationId;
          };
        };
      };
    };
  };

  // Jobseeker only: Get own applications
  public query ({ caller }) func getOwnApplications() : async [JobApplication] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view applications");
    };
    if (not (isJobseeker(caller))) {
      Runtime.trap("Unauthorized: Only jobseekers can view their applications");
    };
    jobApplications.values().toArray().filter(func(app) { app.applicantId == caller });
  };

  // Admin only: Get all jobs
  public query ({ caller }) func getAllJobs() : async [JobPosting] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    jobPostings.values().toArray();
  };

  // Admin only: Get all applications
  public query ({ caller }) func getAllApplications() : async [JobApplication] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    jobApplications.values().toArray();
  };

  // Admin only: Get platform stats
  public query ({ caller }) func getPlatformStats() : async (Nat, Nat, Nat) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    (userProfiles.size(), jobPostings.size(), jobApplications.size());
  };
};
